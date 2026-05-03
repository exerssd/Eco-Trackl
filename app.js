const express = require('express');
const path = require('path');
const app = express();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Emission calculation constants
const EMISSION_FACTORS = {
  motor: 0.1,      // kg CO2e per km
  mobil: 0.2,      // kg CO2e per km (mobil/car in Indonesian)
  car: 0.2         // Alternative English term
};

// POST /calculate endpoint
app.post('/calculate', (req, res) => {
  try {
    // Extract data from request body
    const { jarak, kendaraan, durasi_ac, durasi_laptop } = req.body;

    // ===== VALIDATION =====
    
    // 1. Check if all required fields are present
    if (jarak === undefined || kendaraan === undefined || durasi_ac === undefined || durasi_laptop === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Semua field wajib diisi (jarak, kendaraan, durasi_ac, durasi_laptop)'
      });
    }

    // 2. Check if numeric fields are actually numbers
    if (typeof jarak !== 'number' || typeof durasi_ac !== 'number' || typeof durasi_laptop !== 'number') {
      return res.status(400).json({
        success: false,
        error: 'Nilai jarak, durasi_ac, dan durasi_laptop harus berupa angka'
      });
    }

    // 3. Check for negative values
    if (jarak < 0 || durasi_ac < 0 || durasi_laptop < 0) {
      return res.status(400).json({
        success: false,
        error: 'Nilai jarak dan durasi tidak boleh negatif'
      });
    }

    // 4. Check if kendaraan is a string and valid
    if (typeof kendaraan !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Nilai kendaraan harus berupa teks (motor atau mobil)'
      });
    }

    const kendaraanNormalized = kendaraan.toLowerCase();
    if (kendaraanNormalized !== 'motor' && kendaraanNormalized !== 'mobil' && kendaraanNormalized !== 'car') {
      return res.status(400).json({
        success: false,
        error: 'Nilai kendaraan hanya boleh "motor" atau "mobil" (car)'
      });
    }

    // ===== CALCULATION =====

    // Get the correct emission factor
    const emissionFactor = EMISSION_FACTORS[kendaraanNormalized] || EMISSION_FACTORS.mobil;

    // Calculate emissions for each category
    const emisiKendaraan = jarak * emissionFactor;
    const emisiAC = durasi_ac * 1.5;
    const emisiLaptop = durasi_laptop * 0.05;

    // Calculate total emissions
    const totalEmisi = emisiKendaraan + emisiAC + emisiLaptop;

    // Determine status
    const dailyLimit = 15;
    let status = 'Good';
    if (totalEmisi > dailyLimit) {
      status = 'High';
    } else if (totalEmisi > dailyLimit * 0.75) {
      status = 'Warning';
    }

    // Generate eco tip based on emissions
    let ecoTip = '';
    if (emisiKendaraan > emisiAC + emisiLaptop) {
      ecoTip = 'Emisi transportasi Anda tinggi. Pertimbangkan carpooling atau menggunakan kendaraan listrik.';
    } else if (emisiAC > 5) {
      ecoTip = 'Penggunaan AC Anda tinggi. Coba gunakan kipas angin atau kurangi waktu penggunaan.';
    } else {
      ecoTip = 'Pertahankan gaya hidup ramah lingkungan Anda!';
    }

    // ===== RESPONSE =====
    res.status(200).json({
      success: true,
      data: {
        emisiKendaraan: parseFloat(emisiKendaraan.toFixed(2)),
        emisiAC: parseFloat(emisiAC.toFixed(2)),
        emisiLaptop: parseFloat(emisiLaptop.toFixed(2)),
        totalEmisi: parseFloat(totalEmisi.toFixed(2)),
        status: status,
        dailyLimit: dailyLimit,
        ecoTip: ecoTip,
        breakdown: {
          transport: parseFloat(emisiKendaraan.toFixed(2)),
          energy: parseFloat((emisiAC + emisiLaptop).toFixed(2))
        }
      }
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      error: 'Terjadi kesalahan pada server'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server berjalan dengan baik' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🌱 Eco-Track Server berjalan di http://localhost:${PORT}`);
  console.log(`📊 Endpoint kalkulator: POST http://localhost:${PORT}/calculate\n`);
});
