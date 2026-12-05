const Joi = require('joi');
const Listing = require('./Models/listing');

module.exports.listingSchema = Joi.object({
    listing :Joi.object({
        title: Joi.string().required(),
        decompression: Joi.string().required(),
        location: Joi.string().required(),
        country: Joi.string().required(),
        title: Joi.price().required().min(0),
        title: Joi.string().allow("", null),
    }).require(),
});