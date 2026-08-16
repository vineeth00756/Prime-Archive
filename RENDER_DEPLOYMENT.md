# Deployment to Render

## Quick Start for Render Deployment

This project is ready to deploy on Render. Follow these steps:

### 1. Prepare Your Repository
```bash
git init
git add .
git commit -m "Initial commit: Prime Archive ready for Render deployment"
```

### 2. Push to GitHub/GitLab
- Create a new repository on GitHub or GitLab
- Push your code to your repository

### 3. Create Render Service
1. Go to [https://render.com](https://render.com)
2. Sign up or log in
3. Click "New +" → "Web Service"
4. Connect your GitHub/GitLab repository
5. Fill in the deployment settings:
   - **Name**: `prime-archive` (or your preferred name)
   - **Runtime**: `Python 3`
   - **Build Command**: (leave blank or use default)
   - **Start Command**: `python server.py`
   - **Instance Type**: Free tier (or Starter for better performance)
6. Click "Create Web Service"

### 4. Environment Variables
No environment variables are required. The server automatically detects the PORT from Render.

### 5. Access Your Site
Once deployed, your site will be available at: `https://[your-service-name].onrender.com`

## Cost Optimization

- **Free Tier**: Instance spins down after 15 minutes of inactivity (free, no credits)
- **Starter Plan**: $7/month (recommended if you want always-on service)
- **Pro Plans**: Scale as needed

## Project Files

- `server.py` - Custom Python server with SPA routing support
- `Procfile` - Tells Render how to start the application
- `render.yaml` - Alternative Render configuration (optional)
- `.renderignore` - Files to exclude from deployment

## Features

✅ SPA routing support (all pages accessible from root)
✅ Static file serving (CSS, JS, images, audio)
✅ Cache headers for performance
✅ Zero dependencies (built-in Python server)
✅ Minimal deployment size

## Troubleshooting

**Page not found errors**: The custom server.py handles SPA routing automatically.
**404 on subpages**: Ensure you're accessing via the root URL or the deployment domain.

## Next Steps

- Configure a custom domain on Render (optional)
- Set up auto-deploy from your Git repository
- Monitor logs in Render dashboard
