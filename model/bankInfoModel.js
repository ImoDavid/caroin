const mongoose = require('mongoose');


const bankInfoSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
    bank_name: {
        type: String,
        required: true,
        min: 3,
        max: 100,
    },
    account_name: {
        type: String,
        required: true,
        min: 3,
        max: 100,
    },
    account_number: {
        type: String,
        required: true,
        min: 3,
        max: 100,
    },
    swift_code: {
        type: String,
        required: true,
        min: 3,
        max: 100,
    },
    bitcoin_address: {
        type: String,
        required: true,
        min: 3,
        max: 100,
    },
    euth_address: {
        type: String,
        required: true,
        min: 3,
        max: 100,
    },
    created_at: {
        type: Date,
        default: Date.now(),
        required: true,
    },
    updated_at: {
        type: Date,
        default: Date.now(),
        required: true,
    },
}, {
    timestamps: true,
    versionKey: false,
});

const BankInfo = mongoose.model("BankInfo", bankInfoSchema);
module.exports = BankInfo;