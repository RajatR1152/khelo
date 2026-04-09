const mongoose = require('mongoose')

const gallerySchema = new mongoose.Schema({
    title: String,
    image: String 
}, { timestamps: true })

const gallery = mongoose.model('gallery', gallerySchema);

module.exports = gallery;