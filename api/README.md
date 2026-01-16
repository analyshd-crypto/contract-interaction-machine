# Machine Token API Documentation

## Overview
REST API for interacting with the Machine Token contract on Base Mainnet.

**Base URL:** `http://localhost:3001` (development) or your production domain

## Endpoints

### Health Check
**GET** `/health`

Check if API is running.

**Response:**
```json
{
  "status": "ok",
  "contract": "0x6Aca154A723A841B79c9eDeE0F3Eeb3A470C3378",
  "network": "Base Mainnet"
}
```

---

### Check Whitelist Status
**GET** `/api/whitelist/:address`

Check if an address is whitelisted.

**Parameters:**
- `address` (string): Ethereum wallet address

**Response:**
```json
{
  "success": true,
  "address": "0x8F522b8D5E7916e892B8aF730D03C95AcCa94187",
  "whitelisted": true
}
```

---

### Check Claim Status
**GET** `/api/claim-status/:address`

Check if an address has already claimed tokens.

**Parameters:**
- `address` (string): Ethereum wallet address

**Response:**
```json
{
  "success": true,
  "address": "0x8F522b8D5E7916e892B8aF730D03C95AcCa94187",
  "whitelisted": true,
  "hasClaimed": false
}
```

---

### Get Vesting Information
**GET** `/api/vesting/:address`

Get vesting schedule details for an address.

**Parameters:**
- `address` (string): Ethereum wallet address

**Response:**
```json
{
  "success": true,
  "address": "0x8F522b8D5E7916e892B8aF730D03C95AcCa94187",
  "vesting": {
    "total": "5850000000000000000000000",
    "claimed": "0",
    "startTime": "1705425600"
  }
}
```

**Vesting Schedule:**
- `total`: Total vested tokens (60% of 6.5M)
- `claimed`: Already claimed vested tokens
- `startTime`: Vesting start timestamp
  - After 30 days: 40% unlocked
  - After 60 days: 20% unlocked

---

### Get Complete User Information
**GET** `/api/user-info/:address`

Get all user data in one request (whitelist, claim status, vesting).

**Parameters:**
- `address` (string): Ethereum wallet address

**Response:**
```json
{
  "success": true,
  "address": "0x8F522b8D5E7916e892B8aF730D03C95AcCa94187",
  "whitelisted": true,
  "hasClaimed": false,
  "vesting": {
    "total": "5850000000000000000000000",
    "claimed": "0",
    "startTime": "1705425600"
  }
}
```

---

## Error Handling

All error responses follow this format:

```json
{
  "success": false,
  "error": "Invalid address"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `400`: Bad request (invalid address format)
- `500`: Server error

---

## Setup Instructions

### 1. Install Dependencies
```bash
cd api
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

The API will be available at `http://localhost:3001`

### 3. Test an Endpoint
```bash
curl http://localhost:3001/health

curl http://localhost:3001/api/whitelist/0x8F522b8D5E7916e892B8aF730D03C95AcCa94187
```

### 4. Build for Production
```bash
npm run build
npm start
```

---

## Contract Details

| Property | Value |
|----------|-------|
| Address | `0x6Aca154A723A841B79c9eDeE0F3Eeb3A470C3378` |
| Network | Base Mainnet (Chain ID: 8453) |
| RPC | https://mainnet.base.org |
| Token Name | Machine |
| Token Symbol | MACHINES |
| Total Supply | 100,000,000,000 |
| Claim Amount | 6,500,000 per user |
| Claim Fee | 0.0065 ETH |

---

## Frontend Integration Example

```javascript
// Fetch user info
async function getUserInfo(address) {
  const response = await fetch(`http://localhost:3001/api/user-info/${address}`);
  const data = await response.json();
  return data;
}

// Example usage
const userInfo = await getUserInfo('0x8F522b8D5E7916e892B8aF730D03C95AcCa94187');
console.log('Whitelisted:', userInfo.whitelisted);
console.log('Has Claimed:', userInfo.hasClaimed);
console.log('Vesting Total:', userInfo.vesting.total);
```

---

## Deployment

To deploy the API to production:

1. **Vercel** (Recommended)
   ```bash
   npm install -g vercel
   vercel
   ```

2. **Heroku**
   ```bash
   heroku login
   heroku create
   git push heroku main
   ```

3. **AWS/GCP/Azure** - Use standard Node.js deployment procedures

Once deployed, update your frontend to point to the production API URL instead of localhost.

---

## Support

For issues or questions, contact: dev@cryptomachinefoundation.com
