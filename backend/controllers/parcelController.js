const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const { calculateCharge } = require('../utils/charge');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const generateTrackingId = () =>
  'SP' + Date.now() + Math.floor(100 + Math.random() * 900);

// POST /api/v1/parcels
exports.createParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    const hub = await Hub.findById(originHubId); // bad id -> CastError -> 400
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    }

    // charge is ALWAYS computed on the server; client value is ignored
    const charge = calculateCharge(weightKg, serviceType);

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge,
    });

    // background work: emit event, do NOT wait for the notification
    try {
      const customer = await Customer.findById(req.user.id).select('email');
      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer ? customer.email : 'unknown',
      });
    } catch (e) {
      console.error('Could not emit parcel-booked:', e.message);
    }

    res.status(201).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/parcels/my
exports.getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/parcels/:id/cancel  (owner only, only when booked)
exports.cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

    if (String(parcel.customerId) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcel' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only parcels with status "booked" can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/parcels/:id/status  (agent) forward-only, one step at a time
exports.updateStatus = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1) {
      return res.status(400).json({ success: false, message: `Cannot update a ${parcel.status} parcel` });
    }
    // if client sends a status use it, otherwise move to the next one
    const newStatus = req.body.status || FLOW[currentIndex + 1];
    const newIndex = FLOW.indexOf(newStatus);

    if (newIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid move: ${parcel.status} -> ${newStatus}. Next allowed status is ${FLOW[currentIndex + 1] || 'none'}`,
      });
    }
    parcel.status = newStatus;
    await parcel.save();

    res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
};
