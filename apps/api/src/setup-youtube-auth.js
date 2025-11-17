require('dotenv').config({ path: '../../.env' });
const { google } = require('googleapis');
const http = require('http');
const url = require('url');

const oauth2Client = new google.auth.OAuth2(
  process.env.YOUTUBE_CLIENT_ID,
  process.env.YOUTUBE_CLIENT_SECRET,
  'http://localhost:3000/oauth2callback'
);

const scopes = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube',
  'https://www.googleapis.com/auth/youtube.force-ssl'
];

console.log('\n🔐 YouTube OAuth Setup\n');
console.log('Visit this URL to authorize:\n');
console.log(oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: scopes,
  prompt: 'consent'  // Force to get refresh token
}));
console.log('\n');

const server = http.createServer(async (req, res) => {
  if (req.url.indexOf('/oauth2callback') > -1) {
    const qs = url.parse(req.url, true).query;

    try {
      const { tokens } = await oauth2Client.getToken(qs.code);

      console.log('\n✅ Authorization successful!\n');
      console.log('Add this line to your .env file:\n');
      console.log(`YOUTUBE_REFRESH_TOKEN=${tokens.refresh_token}\n`);

      res.end('✅ Authentication successful! You can close this window and check your terminal.');
      server.close();
    } catch (error) {
      console.error('❌ Error getting tokens:', error);
      res.end('❌ Authentication failed. Check your terminal.');
      server.close();
    }
  }
}).listen(3000, () => {
  console.log('Waiting for authorization... (Server running on port 3000)');
});
