const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: String,
    date: Date,
    description: String,
    location: String
})

const events = new mongoose.model("events", eventSchema);

module.exports = events;