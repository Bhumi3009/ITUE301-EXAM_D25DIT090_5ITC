// Runs BEFORE any database call
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body;

  if (!originHubId || typeof originHubId !== 'string') {
    return res.status(400).json({ success: false, message: 'originHubId is required' });
  }
  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    return res.status(400).json({ success: false, message: 'destinationCity must be a non-empty string' });
  }
  const weight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || weightKg === '' || Number.isNaN(weight)) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number' });
  }
  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }

  req.body.weightKg = weight;
  next();
}

module.exports = validateParcel;
