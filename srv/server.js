const cds = require('@sap/cds');
const cors = require('cors');
const cov2ap = require('@sap/cds-odata-v2-adapter-proxy');
const customAuthMiddleware = require('./custom');
const { expressJwtSecret } = require('jwks-rsa');

cds.on('bootstrap', app => {
  app.use(cors());
  app.use(customAuthMiddleware); // Apply custom authentication middleware
  app.use(cov2ap()); // Apply OData V2 adapter proxy
});

module.exports = cds.server;
