const express = require('express');
const payload = require('payload');
const path = require('path');

const app = express();

// Initialize Payload
const start = async () => {
  await payload.init({
    secret: process.env.PAYLOAD_SECRET || 'your-secret-key',
    express: app,
    onInit: () => {
      payload.logger.info(`Payload Admin URL: ${payload.getAdminURL()}`);
    },
  });

  // Add your own express middleware here
  app.use('/admin', payload.authenticate);

  // If you're using Next.js, you can serve it here
  // app.use('/', require('next'));

  app.listen(3000, () => {
    console.log('Server started on http://localhost:3000');
  });
};

start();
