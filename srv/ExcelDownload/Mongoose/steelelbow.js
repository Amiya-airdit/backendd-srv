var mongoose = require('mongoose');
var mongoosePaginate = require('mongoose-paginate');

var assetSchema = new mongoose.Schema({any: mongoose.Schema.Types.Mixed },{strict:false});
assetSchema.plugin(mongoosePaginate);
assetSchema.index({ "Elbow No": 'text',"Connection Type":'text','System Type':'text','Unique Id':'text' });

// assetSchema.index({ sequence: 1 , projectID: 1}, { unique: true });
module.exports = mongoose.model('SteelElbow', assetSchema);