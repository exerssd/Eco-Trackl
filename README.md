# Eco-Track Carbon Calculator - Backend Setup

## Project Structure

```
Eco-track/
├── app.js                 # Express server with /calculate endpoint
├── package.json          # Dependencies
├── Public/               # Static files (frontend)
│   ├── index.html       # Landing page
│   ├── calculator.html  # Calculator page
│   ├── style.css        # Styling
│   ├── main.js          # Landing page scripts
│   └── calculator.js    # Calculator with fetch() to server
└── README.md            # This file
```

## Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

This installs:
- `express` - Web framework
- `nodemon` - Auto-restart server during development (optional)

### 2. Run the Server

**Development mode** (with auto-restart):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

Server will start at: `http://localhost:3000`

## API Endpoints

### POST /calculate

Calculate carbon emissions based on user input.

**Request Body:**
```json
{
  "jarak": 50,          // Distance in km (number, required)
  "kendaraan": "motor", // Vehicle type: "motor" or "mobil" (string, required)
  "durasi_ac": 2,       // AC usage hours (number, required)
  "durasi_laptop": 3    // Laptop usage hours (number, required)
}
```

**Success Response (HTTP 200):**
```json
{
  "success": true,
  "data": {
    "emisiKendaraan": 5,      // Transport emissions in kg CO2e
    "emisiAC": 3,             // AC emissions in kg CO2e
    "emisiLaptop": 0.15,      // Laptop emissions in kg CO2e
    "totalEmisi": 8.15,       // Total emissions in kg CO2e
    "status": "Good",         // Status: Good, Warning, or High
    "dailyLimit": 15,         // Daily limit in kg CO2e
    "ecoTip": "Pertahankan...",  // Personalized eco tip
    "breakdown": {
      "transport": 5,
      "energy": 3.15
    }
  }
}
```

**Error Response (HTTP 400):**
```json
{
  "success": false,
  "error": "Semua field wajib diisi (jarak, kendaraan, durasi_ac, durasi_laptop)"
}
```

### Validation Rules

The server performs the following validations:

1. **Missing Fields** - Returns 400 if any required field is missing
2. **Type Validation** - Returns 400 if:
   - `jarak`, `durasi_ac`, `durasi_laptop` are not numbers
   - `kendaraan` is not a string
3. **Negative Values** - Returns 400 if any distance or duration is negative
4. **Invalid Vehicle Type** - Returns 400 if `kendaraan` is not "motor" or "mobil"

**Error message format:**
```json
{
  "success": false,
  "error": "Pesan error spesifik"
}
```

## Calculation Logic

### Emission Factors

- **Motor**: 0.1 kg CO2e per km
- **Mobil (Car)**: 0.2 kg CO2e per km
- **AC**: 1.5 kg CO2e per hour
- **Laptop**: 0.05 kg CO2e per hour

### Formula

```
Emisi Kendaraan = jarak × emission_factor
Emisi AC = durasi_ac × 1.5
Emisi Laptop = durasi_laptop × 0.05
Total Emisi = Emisi Kendaraan + Emisi AC + Emisi Laptop
```

### Status Determination

- **Good**: Total ≤ 11.25 kg CO2e (75% of limit)
- **Warning**: 11.25 < Total ≤ 15 kg CO2e
- **High**: Total > 15 kg CO2e

## Frontend Integration

The calculator frontend sends data to the server using `fetch()`:

```javascript
const payload = {
  jarak: 50,
  kendaraan: 'motor',
  durasi_ac: 2,
  durasi_laptop: 3
};

fetch('/calculate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload)
})
.then(response => response.json())
.then(data => {
  if (data.success) {
    // Handle success
    console.log(data.data);
  } else {
    // Handle error
    console.error(data.error);
  }
});
```

### Error Handling

Errors are displayed in the `#error-message` div with styling:
- Red background (#ffebee)
- Error icon (⚠️)
- Smooth slide-down animation

## Testing with cURL

```bash
# Test successful calculation
curl -X POST http://localhost:3000/calculate \
  -H "Content-Type: application/json" \
  -d '{"jarak":50,"kendaraan":"motor","durasi_ac":2,"durasi_laptop":3}'

# Test validation error - missing field
curl -X POST http://localhost:3000/calculate \
  -H "Content-Type: application/json" \
  -d '{"jarak":50,"durasi_ac":2}'

# Test validation error - negative value
curl -X POST http://localhost:3000/calculate \
  -H "Content-Type: application/json" \
  -d '{"jarak":-50,"kendaraan":"motor","durasi_ac":2,"durasi_laptop":3}'
```

## Environment Variables

You can set a custom port using:
```bash
PORT=5000 npm start
```

## Technology Stack

- **Backend**: Node.js + Express.js
- **Frontend**: Vanilla JavaScript (fetch API)
- **Styling**: CSS3
- **Icons**: Bootstrap Icons

## Features

✅ Server-side validation with detailed error messages
✅ Real-time calculation results
✅ Personalized eco-tips based on usage patterns
✅ Status indication (Good/Warning/High)
✅ Error display with visual feedback
✅ Mobile-responsive design
✅ Smooth animations and transitions

## Future Enhancements

- Database integration for saving user history
- Authentication & user profiles
- Community leaderboards
- Export calculation reports
- Integration with weather API for seasonal tips
- Multi-language support
