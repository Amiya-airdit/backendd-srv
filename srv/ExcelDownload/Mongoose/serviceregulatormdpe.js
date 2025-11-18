var mongoose = require('mongoose');
var mongoosePaginate = require('mongoose-paginate');

var assetSchema = new mongoose.Schema({any: mongoose.Schema.Types.Mixed },{strict:false});
assetSchema.plugin(mongoosePaginate);
assetSchema.index({ "Size (mm)": 'text' });


module.exports = mongoose.model('serviceregulatormdpe', assetSchema);