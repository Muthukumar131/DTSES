try {
    console.log('Attempting to require authController...');
    const controller = require('../controllers/authController');
    console.log('Success:', Object.keys(controller));
} catch (e) {
    console.error('Error:', e);
}
