import React, { useState, useEffect } from 'react';
import { useTickets } from '../context/TicketContext';
import { useAuth } from '../context/AuthContext';
import { apiCall } from '../config/api';
import { 
  Ticket, 
  Clock, 
  CheckCircle, 
  TrendingUp, 
  AlertCircle,
  MessageSquare,
  Users,
  Bell,
  Trash2,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';


const Dashboard = () => {
  const { tickets, fetchTickets } = useTickets();
  const { user, getAuthHeaders } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [deletingNotification, setDeletingNotification] = useState(null);
  const [deletingAll, setDeletingAll] = useState(false);

  useEffect(() => {
    fetchTickets();
    fetchNotifications();
  }, [fetchTickets]);

  const fetchNotifications = async () => {
    try {
      const data = await apiCall(`/notifications.php?userId=${user?.id}`, { 
        headers: getAuthHeaders() 
      });
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.is_read).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markNotificationsRead = async () => {
    try {
      await apiCall('/notifications.php', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ userId: user?.id }),
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error marking notifications read:', error);
    }
  };

  const deleteNotification = async (id) => {
    setDeletingNotification(id);
    try {
      await apiCall('/notifications.php', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ id, userId: user?.id, _method: 'DELETE' }),
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error deleting notification:', error);
    } finally {
      setDeletingNotification(null);
    }
  };

  const deleteAllNotifications = async () => {
    setDeletingAll(true);
    try {
      await apiCall('/notifications.php', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ userId: user?.id, _method: 'DELETE' }),
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error deleting all notifications:', error);
    } finally {
      setDeletingAll(false);
    }
  };

  const handleBellClick = () => {
    setShowNotifications(!showNotifications);
  };

  // Use tickets already filtered by the backend API
  const filteredTickets = tickets;

  const recentTickets = filteredTickets
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const stats = {
    totalTickets: filteredTickets.length,
    openTickets: filteredTickets.filter(t => t.status === 'open').length,
    inProgressTickets: filteredTickets.filter(t => t.status === 'in_progress' || t.status === 'in-progress').length,
    resolvedClosedTickets: filteredTickets.filter(t => t.status === 'resolved' || t.status === 'closed').length,
    criticalTickets: filteredTickets.filter(t => t.priority === 'critical' && t.status !== 'resolved' && t.status !== 'closed').length,
  };

  // Pie chart data
  const COLORS = ['#3B82F6', '#F59E0B', '#10B981'];
  const pieData = [
    { name: 'Open', value: stats.openTickets },
    { name: 'In Progress', value: stats.inProgressTickets },
    { name: 'Resolved/Closed', value: stats.resolvedClosedTickets },
  ];
  const filteredPieData = pieData.filter(entry => entry.value > 0);

  // Debug logging
  console.log('=== PIE CHART DEBUG ===');
  console.log('Stats:', stats);
  console.log('Pie data:', pieData);
  console.log('Filtered pie data:', filteredPieData);
  console.log('Filtered pie data length:', filteredPieData.length);
  console.log('All tickets statuses:', filteredTickets.map(t => t.status));

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'in_progress':
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };




  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-gray-600">
            Here's what's happening with your helpdesk today.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {['ruser', 'leader', 'admin', 'staff'].includes(user?.role) && (
            <div className="relative">
              <button
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                onClick={handleBellClick}
              >
                <Bell className="h-5 w-5 mr-2" />
                Notifications
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full transform translate-x-1/2 -translate-y-1/2">
                    {unreadCount}
                  </span>
                )}
              </button>
              {/* Notification Modal */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-96 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto animate-fadeIn">
                  <div className="p-4 border-b font-semibold text-gray-900 flex justify-between items-center">
                    <span>Notifications</span>
                    <div className="flex items-center space-x-2">
                      {notifications.length > 0 && (
                        <>
                          {unreadCount > 0 && (
                            <button
                              onClick={markNotificationsRead}
                              className="text-blue-500 hover:text-blue-700 text-sm font-medium"
                              title="Mark all as read"
                            >
                              Mark Read ({unreadCount})
                            </button>
                          )}
                          <button
                            onClick={deleteAllNotifications}
                            disabled={deletingAll}
                            className="text-red-500 hover:text-red-700 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete all notifications"
                          >
                            {deletingAll ? 'Deleting...' : 'Delete All'}
                          </button>
                        </>
                      )}
                      <button 
                        className="text-gray-400 hover:text-gray-600" 
                        onClick={() => setShowNotifications(false)}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="divide-y">
                    {notifications.length === 0 && (
                      <div className="p-4 text-gray-500 text-sm">No notifications</div>
                    )}
                    {notifications.map((n) => (
                      <div key={n.id} className={`p-4 ${!n.is_read ? 'bg-blue-50' : ''} group relative`}>
                        <div className="flex justify-between items-start">
                          <div className="flex-1 pr-8">
                            <div className="flex items-center space-x-2">
                              <div className="text-sm text-gray-800">{n.message}</div>
                              <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                                n.type === 'status_change' ? 'bg-blue-100 text-blue-800' :
                                n.type === 'comment' ? 'bg-green-100 text-green-800' :
                                n.type === 'assignment' ? 'bg-purple-100 text-purple-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {n.type.replace('_', ' ')}
                              </span>
                            </div>
                            {n.ticket_number && (
                              <div className="text-xs text-gray-500 mt-1">Ticket: {n.ticket_number}</div>
                            )}
                            <div className="text-xs text-gray-400 mt-1">{new Date(n.created_at).toLocaleString()}</div>
                          </div>
                          <button
                            onClick={() => deleteNotification(n.id)}
                            disabled={deletingNotification === n.id}
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete notification"
                          >
                            {deletingNotification === n.id ? (
                              <div className="animate-spin h-4 w-4 border-2 border-red-400 border-t-transparent rounded-full"></div>
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="bg-blue-500 p-3 rounded-lg">
                <Ticket className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Tickets</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalTickets}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="bg-yellow-500 p-3 rounded-lg">
                <Clock className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Open Tickets</p>
              <p className="text-2xl font-bold text-gray-900">{stats.openTickets}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="bg-yellow-400 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-gray-900">{stats.inProgressTickets}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="bg-green-500 p-3 rounded-lg">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Resolved/Closed</p>
              <p className="text-2xl font-bold text-gray-900">{stats.resolvedClosedTickets}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="bg-red-500 p-3 rounded-lg">
                <AlertCircle className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Critical</p>
              <p className="text-2xl font-bold text-gray-900">{stats.criticalTickets}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Tickets */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="px-4 md:px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Recent Tickets</h3>
            </div>
            <div className="p-4 md:p-6">
              <div className="space-y-4">
                {recentTickets.map((ticket) => (
                  <div key={ticket.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {ticket.title || `Ticket #${ticket.ticket_number || ticket.id}`}
                        </h4>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                          {ticket.status}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {ticket.customerName} • {new Date(ticket.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MessageSquare className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-500">0</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions & Activity */}
        <div className="space-y-6">
          {(user?.role === 'ruser' || user?.role === 'leader') && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="px-4 md:px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
              </div>
              <div className="p-4 md:p-6 space-y-3">
                <button 
                  className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  onClick={() => navigate('/create-ticket')}
                >
                  <Ticket className="h-4 w-4 mr-2" />
                  Create New Ticket
                </button>
              </div>
            </div>
          )}

          {/* Ticket Status Overview */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="px-4 md:px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Ticket Status Overview</h3>
            </div>
            <div className="p-4 md:p-6 flex flex-col items-center justify-center" style={{ minHeight: 260 }}>
              
              {/* Simple HTML-based pie chart that will definitely work */}
              <div className="relative w-48 h-48 mx-auto mb-4">
                {(() => {
                  const total = pieData.reduce((sum, item) => sum + item.value, 0);
                  console.log('Pie chart debug - Total:', total, 'Pie data:', pieData);
                  
                  if (total === 0) {
                    return (
                      <div className="flex items-center justify-center w-full h-full text-gray-400 text-sm">
                        No data to display
                      </div>
                    );
                  }
                  
                  let currentAngle = 0;
                  const segments = [];
                  
                  pieData.forEach((entry, idx) => {
                    if (entry.value === 0) return;
                    
                    const percentage = (entry.value / total) * 100;
                    const angle = (percentage / 100) * 360;
                    const startAngle = currentAngle;
                    currentAngle += angle;
                    
                    const x1 = 50 + 40 * Math.cos((startAngle - 90) * Math.PI / 180);
                    const y1 = 50 + 40 * Math.sin((startAngle - 90) * Math.PI / 180);
                    const x2 = 50 + 40 * Math.cos((currentAngle - 90) * Math.PI / 180);
                    const y2 = 50 + 40 * Math.sin((currentAngle - 90) * Math.PI / 180);
                    
                    const largeArcFlag = angle > 180 ? 1 : 0;
                    
                    segments.push(
                      <svg key={entry.name} className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                        <path
                          d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                          fill={COLORS[idx]}
                          stroke="white"
                          strokeWidth="1"
                        />
                        <text
                          x={50 + 25 * Math.cos((startAngle + angle/2 - 90) * Math.PI / 180)}
                          y={50 + 25 * Math.sin((startAngle + angle/2 - 90) * Math.PI / 180)}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className="text-xs font-bold fill-white"
                        >
                          {entry.value}
                        </text>
                      </svg>
                    );
                  });
                  
                  console.log('Pie chart segments:', segments.length);
                  
                  // If only one segment, show a full circle
                  if (segments.length === 1) {
                    const entry = pieData.find(item => item.value > 0);
                    const idx = pieData.indexOf(entry);
                    return (
                      <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill={COLORS[idx]}
                          stroke="white"
                          strokeWidth="1"
                        />
                        <text
                          x="50"
                          y="50"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className="text-sm font-bold fill-white"
                        >
                          {entry.value}
                        </text>
                      </svg>
                    );
                  }
                  
                  return segments;
                })()}
              </div>
              
              {/* Fallback to Recharts if HTML fails */}
              <div style={{ width: '100%', height: '150px', display: 'none' }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={60}
                      label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                    >
                      {pieData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              {/* Legend */}
              <div className="flex justify-center mt-4 space-x-6">
                {pieData.map((entry, idx) => (
                  <div key={entry.name} className="flex items-center space-x-2">
                    <span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx] }}></span>
                    <span className="text-sm text-gray-700">{entry.name}:</span>
                    <span className="text-sm font-bold text-blue-700">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;