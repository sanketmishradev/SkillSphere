const Availability = require('../models/Availability');

// @desc   Freelancer sets their availability
// @route  POST /api/availability
exports.setAvailability = async (req, res) => {
  try {
    const { date, slots } = req.body;

    const availability = await Availability.create({
      freelancer: req.user._id,
      date,
      slots,
    });

    res.status(201).json(availability);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get a freelancer's availability
// @route  GET /api/availability/:freelancerId
exports.getAvailability = async (req, res) => {
  try {
    const availability = await Availability.find({ freelancer: req.params.freelancerId }).sort({ date: 1 });
    res.status(200).json(availability);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Book a slot (client books freelancer's time)
// @route  PUT /api/availability/:id/book/:slotId
exports.bookSlot = async (req, res) => {
  try {
    const availability = await Availability.findById(req.params.id);
    if (!availability) {
      return res.status(404).json({ message: 'Availability not found' });
    }

    const slot = availability.slots.id(req.params.slotId);
    if (!slot) {
      return res.status(404).json({ message: 'Slot not found' });
    }

    if (slot.isBooked) {
      return res.status(400).json({ message: 'Slot already booked' });
    }

    slot.isBooked = true;
    slot.bookedBy = req.user._id;
    await availability.save();

    res.status(200).json({ message: 'Slot booked successfully', availability });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};