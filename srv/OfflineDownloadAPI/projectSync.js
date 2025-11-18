const { connectToDB } = require("../Env/envFiles.js");

async function projectSync(req, callback) {
  try {
    const db      = await connectToDB();
    const where   = req.query.SELECT?.where ?? [];
    const q       = {};
    for (let i = 0; i < where.length; i += 1) {
      if (where[i]?.ref && where[i + 1] === '=' && where[i + 2]?.val !== undefined) {
        q[where[i].ref[0]] = where[i + 2].val;
        i += 2;
      }
    }

    const pageSize = +q.pageSize || 10;
    const page     = Math.max(+q.page || 1, 1);
    const skip     = (page - 1) * pageSize;
    const equip    = q.equipmentType;
    const project  = q.projectName;

    const baseFilter = { projectName: project, isDeleted: false };

    const [activityForms, assetForms] = await Promise.all([
      db.collection('Activityforms')
        .find({ objectType: equip, isVisible: true })
        .sort({ Position: 1 }).toArray(),
      db.collection('AssetsForm')
        .find({ objectType: equip, isVisible: true })
        .sort({ Position: 1 }).toArray()
    ]);

    const aggr = (collName, extraMatch = {}) => ([
      { $match: { ...baseFilter, ...extraMatch } },
      { $facet: {
          rows: [ { $skip: skip }, { $limit: pageSize } ],

          stats: [
            {
              $group: {
                _id: null,
                totalRecords: { $sum: 1 },
                pendingCount: {
                  $sum: { $cond: [{ $eq: ["$QA/QC Status", "QC Pending"] }, 1, 0] }
                },
                approvedCount: {
                  $sum: { $cond: [{ $eq: ["$QA/QC Status", "QC Approved"] }, 1, 0] }
                },
                totalPendingLength: {
                  $sum: {
                    $cond: [
                      { $eq: ["$QA/QC Status", "QC Pending"] },
                      { $toDouble: "$Length (m)" },
                      0
                    ]
                  }
                },
                totalApprovedLength: {
                  $sum: {
                    $cond: [
                      { $eq: ["$QA/QC Status", "QC Approved"] },
                      { $toDouble: "$Length (m)" },
                      0
                    ]
                  }
                }
              }
            }
          ]
      }}
    ]);

    const activityRecords = await Promise.all(
      activityForms.map(async f => {
        const coll = "Activity" + f.name.replace(/[^a-z0-9]/gi, '');
        const [facet] = await db.collection(coll).aggregate(aggr(coll)).toArray();

       let data= {
          assetName     : f.name,
          records       : facet.rows,
          ...facet.stats[0],
          currentPage   : page,
          pageSize
        };
        return data;
      })
    );

    const assetRecords = await Promise.all(
      assetForms.map(async f => {
        const coll = f.objectType + f.name.replace(/[^a-z0-9]/gi, '');
        const extra = coll === 'SteelPipe' ? { Status: 'Consumed' } : {};
        const [facet] = await db.collection(coll).aggregate(aggr(coll, extra)).toArray();

        const ids   = facet.rows.map(r => r._id);
        const geoId = new Set(
          (await db.collection('assetnetworks')
                   .find({ "properties.recordId": { $in: ids } })
                   .project({ "properties.recordId": 1 })
                   .toArray()).map(d => String(d.properties.recordId))
        );

        const rows = facet.rows.map(r => ({
          ...r,
          isGeoDataAvailableForAsset: geoId.has(String(r._id))
        }));

        let data = {
          assetName: f.name === 'IMS-MRS' ? 'MRS' : f.name,
          records  : rows,
          ...facet.stats[0],
          currentPage: page,
          pageSize
        };
        return data
      })
    );

    const hasMore = {
      activityRecords: activityRecords.some(r => r.totalRecords > page * pageSize),
      assetRecords   : assetRecords  .some(r => r.totalRecords > page * pageSize)
    };

    callback({
      status : 200,
      message: 'Successfully fetched the Details',
      data   : { activityRecords:{data:activityRecords}, assetRecords:{data:assetRecords} },
      hasMore
    });

  } catch (err) {
    console.error('projectSync error', err);
    callback({ status: 500, message: 'Failed to get the Details' });
  }
}


module.exports = {  
  projectSync   
}