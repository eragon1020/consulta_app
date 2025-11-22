const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/database');
const Calculation = require('./models/Calculation');

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

app.use(express.json());
app.use(cors());

app.post('/api/calcular-descuento', (req, res) => {
    try {
        const { precio } = req.body;

        if (typeof precio !== 'number' || precio < 0) {
            return res.status(400).json({
                error: 'El precio debe ser un número válido y mayor o igual a 0'
            });
        }

        const descuento = precio * 0.10;

        res.json({
            precio: precio,
            descuento: descuento,
            porcentajeDescuento: 10
        });
    } catch (error) {
        res.status(500).json({
            error: 'Error al calcular el descuento',
            mensaje: error.message
        });
    }
});

app.post('/api/calcular-precio-final', async (req, res) => {
    try {
        const { nombre, precio, descuento } = req.body;

        if (!nombre || typeof nombre !== 'string') {
            return res.status(400).json({
                error: 'El nombre del producto es requerido'
            });
        }

        if (typeof precio !== 'number' || precio < 0) {
            return res.status(400).json({
                error: 'El precio debe ser un número válido y mayor o igual a 0'
            });
        }

        if (typeof descuento !== 'number' || descuento < 0) {
            return res.status(400).json({
                error: 'El descuento debe ser un número válido y mayor o igual a 0'
            });
        }

        const precioFinal = precio - descuento;

        const calculation = new Calculation({
            nombre,
            precio,
            descuento,
            precioFinal
        });

        await calculation.save();

        res.json({
            nombre: nombre,
            precio: precio,
            descuento: descuento,
            precioFinal: precioFinal,
            id: calculation._id
        });
    } catch (error) {
        res.status(500).json({
            error: 'Error al calcular el precio final',
            mensaje: error.message
        });
    }
});

app.get('/api/obtener-calculos', async (req, res) => {
    try {
        const calculations = await Calculation.find().sort({ createdAt: -1 });

        res.json({
            success: true,
            total: calculations.length,
            data: calculations
        });
    } catch (error) {
        res.status(500).json({
            error: 'Error al obtener los cálculos',
            mensaje: error.message
        });
    }
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        mensaje: 'Servidor funcionando correctamente',
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`Microservicio 1: POST http://localhost:${PORT}/api/calcular-descuento`);
    console.log(`Microservicio 2: POST http://localhost:${PORT}/api/calcular-precio-final`);
    console.log(`Obtener cálculos: GET http://localhost:${PORT}/api/obtener-calculos`);
    console.log(`Health Check: GET http://localhost:${PORT}/api/health`);
});
