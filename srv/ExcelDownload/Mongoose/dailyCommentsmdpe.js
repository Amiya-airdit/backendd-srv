var mongoose = require('mongoose');
var mongoosePaginate = require('mongoose-paginate');

var assetSchema = new mongoose.Schema({any: mongoose.Schema.Types.Mixed },{strict:false});
assetSchema.plugin(mongoosePaginate);
assetSchema.index({ "Comments": 'text' });

module.exports = mongoose.model('dailyCommentsmdpe', assetSchema);