const axios = require('axios');

class KeycloakAdminService {
  constructor() {
    this.baseUrl = process.env.KEYCLOAK_URL;
    this.realm = process.env.KEYCLOAK_REALM;
    this.clientId = 'cv-backend-api';
    this.clientSecret = process.env.KEYCLOAK_CLIENT_SECRET;
    this.adminToken = null;
    this.tokenExpiry = null;
  }

  async getAdminToken() {
    if (this.adminToken && this.tokenExpiry > Date.now()) {
      return this.adminToken;
    }

    const response = await axios.post(
      `${this.baseUrl}/realms/master/protocol/openid-connect/token`,
      new URLSearchParams({
        client_id: this.clientId,
        client_secret: this.clientSecret,
        grant_type: 'client_credentials'
      })
    );

    this.adminToken = response.data.access_token;
    this.tokenExpiry = Date.now() + (response.data.expires_in * 1000);
    return this.adminToken;
  }

  async createUser(userData) {
    const token = await this.getAdminToken();
    
    const response = await axios.post(
      `${this.baseUrl}/admin/realms/${this.realm}/users`,
      {
        username: userData.email,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        enabled: true,
        credentials: [{
          type: 'password',
          value: userData.password,
          temporary: false
        }]
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return response;
  }

  async getUserByEmail(email) {
    const token = await this.getAdminToken();
    
    const response = await axios.get(
      `${this.baseUrl}/admin/realms/${this.realm}/users?email=${email}`,
      {
        headers: { 'Authorization': `Bearer ${token}` }
      }
    );
    
    return response.data[0];
  }
}

module.exports = new KeycloakAdminService();