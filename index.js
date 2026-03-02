const app = require('./src/app');
const { connectMongo } = require('./src/config/mongodb');

const PORT = process.env.PORT || 3000;

// Connect to MongoDB and start server
connectMongo().then(() => {
    app.listen(PORT, () => {
        console.log(`Logitech server running at http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1);
});
