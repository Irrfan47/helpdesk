# Production Deployment Guide

## Overview
This guide covers deploying your ticket management system to production environments.

## 1. Frontend Deployment

### Build the Application
```bash
# Install dependencies
npm install

# Build for production
npm run build
```

### Environment Variables
Create a `.env.production` file in the root directory:
```env
VITE_API_URL=https://your-backend-domain.com
```

### Deployment Options

#### Option A: Vercel (Recommended)
1. Install Vercel CLI: `npm i -g vercel`
2. Deploy: `vercel --prod`
3. Set environment variables in Vercel dashboard

#### Option B: Netlify
1. Connect your repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables in Netlify dashboard

#### Option C: Static Hosting (AWS S3, GitHub Pages, etc.)
1. Upload the `dist` folder contents
2. Configure your domain to point to the hosting service
3. Set up proper CORS headers

## 2. Backend Deployment

### Environment Setup
Create a `.env` file in the `server` directory:
```env
DB_HOST=your-database-host
DB_USER=your-database-user
DB_PASSWORD=your-database-password
DB_NAME=ticket_management_system
JWT_SECRET=your-secure-jwt-secret
PORT=3001
NODE_ENV=production
```

### Database Setup
1. Set up a production MySQL database
2. Run the schema: `mysql -u user -p database < server/schema.sql`
3. Create the notifications table: `mysql -u user -p database < server/create_notifications_table.sql`

### Deployment Options

#### Option A: Heroku
1. Create a Heroku app
2. Add MySQL addon (ClearDB or JawsDB)
3. Deploy: `git push heroku main`
4. Set environment variables in Heroku dashboard

#### Option B: DigitalOcean App Platform
1. Connect your repository
2. Set build command: `npm install`
3. Set run command: `node server/server.cjs`
4. Add environment variables

#### Option C: AWS EC2
1. Launch an EC2 instance
2. Install Node.js and MySQL
3. Clone your repository
4. Set up PM2: `npm install -g pm2`
5. Start the server: `pm2 start server/server.cjs`

## 3. Domain and SSL Configuration

### Domain Setup
1. Point your domain to your hosting provider
2. Set up DNS records (A record for root, CNAME for www)

### SSL Certificate
- **Vercel/Netlify**: Automatic SSL
- **Heroku**: Automatic SSL
- **Custom server**: Use Let's Encrypt or your hosting provider's SSL

## 4. CORS Configuration

### Update Server CORS Settings
In `server/server.cjs`, update the CORS configuration:

```javascript
// Production CORS configuration
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-frontend-domain.com'] 
    : ['http://localhost:5173'],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
```

## 5. Security Considerations

### Environment Variables
- Never commit `.env` files to version control
- Use strong, unique JWT secrets
- Use environment-specific database credentials

### Database Security
- Use strong passwords
- Restrict database access to your application server
- Enable SSL connections if available

### API Security
- Implement rate limiting
- Add request validation
- Consider using API keys for additional security

## 6. Monitoring and Logging

### Application Monitoring
- Set up error tracking (Sentry, LogRocket)
- Monitor server performance
- Set up uptime monitoring

### Database Monitoring
- Monitor database performance
- Set up backup schedules
- Monitor disk space usage

## 7. Performance Optimization

### Frontend
- Enable gzip compression
- Use CDN for static assets
- Optimize images and assets

### Backend
- Enable database connection pooling
- Implement caching where appropriate
- Optimize database queries

## 8. Backup Strategy

### Database Backups
```bash
# Create backup script
mysqldump -u user -p database > backup.sql

# Automated backup (cron job)
0 2 * * * mysqldump -u user -p database > /backups/backup_$(date +\%Y\%m\%d).sql
```

### Application Backups
- Version control for code
- Environment variable backups
- Configuration file backups

## 9. Troubleshooting

### Common Issues

#### CORS Errors
- Check CORS configuration
- Verify domain settings
- Check browser console for errors

#### Database Connection Issues
- Verify database credentials
- Check network connectivity
- Ensure database is running

#### Build Errors
- Check Node.js version compatibility
- Verify all dependencies are installed
- Check for TypeScript errors

### Debug Mode
For debugging production issues:
```javascript
// Add to server/server.cjs
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}
```

## 10. Maintenance

### Regular Tasks
- Update dependencies regularly
- Monitor security advisories
- Review and rotate secrets
- Monitor application performance

### Scaling Considerations
- Consider load balancing for high traffic
- Implement caching strategies
- Monitor resource usage
- Plan for database scaling

## 11. Rollback Strategy

### Frontend Rollback
- Keep previous builds
- Use blue-green deployment
- Maintain deployment history

### Backend Rollback
- Database migration rollbacks
- Application version rollbacks
- Environment variable rollbacks

## Quick Deployment Checklist

- [ ] Frontend built and deployed
- [ ] Backend deployed and running
- [ ] Database created and migrated
- [ ] Environment variables configured
- [ ] Domain and SSL configured
- [ ] CORS settings updated
- [ ] Monitoring set up
- [ ] Backups configured
- [ ] Security measures implemented
- [ ] Performance optimized
- [ ] Testing completed 