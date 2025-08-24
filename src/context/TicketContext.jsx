import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { apiCall } from '../config/api';

const TicketContext = createContext();

export const useTickets = () => {
  const context = useContext(TicketContext);
  if (!context) {
    throw new Error('useTickets must be used within a TicketProvider');
  }
  return context;
};

export const TicketProvider = ({ children }) => {
  const [tickets, setTickets] = useState([]);
  const [comments, setComments] = useState({});
  const { getAuthHeaders, user } = useAuth();

  const fetchTickets = async () => {
    try {
      let url = '/tickets.php';
      const params = new URLSearchParams();
      
      if (user) {
        params.append('userId', user.id);
        params.append('role', user.role);
        
        // For leader role, include groupId
        if (user.role === 'leader' && user.groupId) {
          params.append('groupId', user.groupId);
        }
      }
      
      if (params.toString()) {
        url += '?' + params.toString();
      }
      
      const data = await apiCall(url, { headers: getAuthHeaders() });
      setTickets(data);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    }
  };

  const createTicket = async (ticketData, isFormData = false) => {
    try {
      const options = {
        method: 'POST',
        headers: isFormData ? { 'Authorization': getAuthHeaders().Authorization } : getAuthHeaders(),
        body: isFormData ? ticketData : JSON.stringify(ticketData),
      };
      const result = await apiCall('/tickets.php', options);
      fetchTickets();
      return true;
    } catch (error) {
      console.error('Error creating ticket:', error);
      return false;
    }
  };

  const updateTicket = async (ticketId, updates) => {
    try {
      const options = {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ id: ticketId, ...updates, userId: user.id, _method: 'PUT' }),
      };
      await apiCall('/tickets.php', options);
      fetchTickets();
      return true;
    } catch (error) {
      console.error('Error updating ticket:', error);
      return false;
    }
  };

  const getTicketById = (id) => {
    return tickets.find(ticket => ticket.id === parseInt(id));
  };

  const fetchComments = async (ticketId) => {
    try {
      const data = await apiCall(`/comments.php?ticketId=${ticketId}`, { headers: getAuthHeaders() });
      setComments(prev => ({ ...prev, [ticketId]: data }));
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const addComment = async (commentData) => {
    try {
      const options = {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ ticketId: commentData.ticketId, content: commentData.content, userId: user.id }),
      };
      await apiCall('/comments.php', options);
      fetchComments(commentData.ticketId);
      return true;
    } catch (error) {
      console.error('Error adding comment:', error);
      return false;
    }
  };

  const getCommentsByTicketId = (ticketId) => {
    return comments[ticketId] || [];
  };

  useEffect(() => {
    if (user) {
      fetchTickets();
    }
  }, [user]);

  const value = {
    tickets,
    createTicket,
    updateTicket,
    getTicketById,
    fetchComments,
    addComment,
    getCommentsByTicketId,
    fetchTickets
  };

  return (
    <TicketContext.Provider value={value}>
      {children}
    </TicketContext.Provider>
  );
};