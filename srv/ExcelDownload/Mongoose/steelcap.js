var mongoose = require('mongoose');
var mongoosePaginate = require('mongoose-paginate');
var assetSchema = new mongoose.Schema({any: mongoose.Schema.Types.Mixed },{strict:false});
// assetSchema.index({ sequence: 1 , projectID: 1}, { unique: true });
assetSchema.plugin(mongoosePaginate);

assetSchema.index({ "Cap No": 'text',"Connection Type":'text','System Type':'text','Unique Id':'text' });

module.exports = mongoose.model('steelcap', assetSchema);

