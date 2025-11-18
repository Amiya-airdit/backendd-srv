/**
* @swagger
* definitions:
*  WorkflowManagement:
*   properties:
*      workFlowId:
*       type: string
*      workflowname:
*       type: string
*      createdTime:
*       type: string
*      vendorName:
*       type: string
*      from:
*       type: string
*      to:
*       type: string
*      isDeleted:
*       type: boolean
*      departmentId:
*       type: string
*      level:
*       type: integer
*/
/**
* @swagger
* definitions:
*  DeviceManagement:
*   properties:
*      Manufacturer:
*       type: string
*      Model:
*       type: string
*      MacAddress:
*       type: string
*      UUID:
*       type: string
*      status:
*       type: string
*      platform:
*       type: string
*      version:
*       type: string
*      departmentId:
*       type: string
*      createdTime:
*       type: string
*      fcmKey:
*       type: string
*      deviceType:
*       type: string
*      userId:
*       type: string
*      lastUpdated:
*       type: string
*      requestedUser:
*       type: string
*      isDeleted:
*       type: string
*/
/**
* @swagger
* definitions:
*  Activitylog:
*   properties:
*      recordId:
*       type: string
*      formName:
*       type: string
*      activity:
*       type: string
*      adminname:
*       type: string
*      username:
*       type: string
*      timestamp:
*       type: string
*      formId:
*       type: string
*      departmentId:
*       type: string
*      source:
*       type: string
*      deviceUUID:
*       type: string
*      deviceModel:
*       type: string
*      taskId:
*       type: string
*      taskName:
*       type: string
*      version:
*       type: string
*      formDescription:
*       type: string
*/


/**
* @swagger
* definitions:
*  User:
*   properties:
*      username:
*       type: string
*      lastname:
*       type: string
*      name:
*       type: string
*      type:
*       type: integer
*      email:
*       type: string
*      phone:
*       type: string
*      department:
*       type: string
*      isDeleted:
*       type: boolean
*      adminType:
*       type: string
*      privilege:
*       type: array
*      imageurl:
*       type: string
*      isUserLocatorActive:
*       type: boolean
*      selectedGroupList:
*       type: array
*      createdDateTime:
*       type: string
*      adminlist:
*       type: array
*      createdBy:
*       type: string
*      createdByMailID:
*       type: string
*      isFirstLogin:
*       type: boolean
*      deviceDetails:
*       type: array
*      lastLoggedInTime:
*       type: string
*/

/**
* @swagger
* definitions:
*  UserView:
*   properties:
*      username:
*       type: string
*      type:
*       type: integer
*      email:
*       type: string
*      departments:
*       type: string
*      createdDateTime:
*       type: string
*/


//To get adminlist by department 





/**
 * @swagger
 * /api/v1/admins/getgroupadmins:
 *   get:
 *     tags:
 *       - Admin
 *     summary:  To get list of all groupadmins
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: Admins
 */


/**
 * @swagger
 * /api/v1/admins/getGroupAdminsnMod/{departments}:
 *   get:
 *     tags:
 *       - Admin
 *     summary:  To get list of admins and moderators based on department id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: departments
 *         description: Pass departmentId 
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Admins
 */


/* Get all UnGrouped Admins */

/**
 * @swagger
 * /api/v1/admins/UMadminslist:
 *   get:
 *     tags:
 *       - Admin
 *     summary:  To get list of un-mapped admins
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: Admins
 */

//Get Mapped Users List
 /**
 * @swagger
 * /api/v1/admins/mappedadminlist:
 *   get:
 *     tags:
 *       - Admin
 *     summary:  To get list of mapped admins
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: Admins
 */



//To create admins or moderators
 /**
 * @swagger
 * /api/v1/admins/create:
 *   post:
 *     tags:
 *       - Admin
 *     summary:  TO create an admin/moderator
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: data
 *         in: formData
 *         type: object 
 *         properties:      # Request parts
 *          username:            
 *           type: string
 *          name:            
 *           type: string
 *          email:           
 *           type: string
 *          departments:           
 *           type: array
 *           items:
 *            type: string
 *          imageurl:           
 *           type: string
 *          privilege:           
 *           type: array
 *           items:
 *            type: integer
 *          type:           
 *           type: array
 *           items:
 *            type: integer
 *          lastname:           
 *           type: string
 *          phone:           
 *           type: string
 *         description: Object to create admin
 *       - name: file
 *         in: formData
 *         type: file
 *         description: Image attachment for avatar
 *     responses:
 *       200:
 *         description: Successfully created
 */

 /**
 * @swagger
 * /api/v1/formsz/formcreationusingexcel:
 *   post:
 *     tags:
 *       - Formsz
 *     summary:  To create form through excel
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: file
 *         in: formData
 *         type: file
 *         description: Upload the excel file(.xlsx) with correct format to create the form.
 *     responses:
 *       200:
 *         description: Successfully created
 */
/**
 * @swagger
 * /api/v1/tasks/convertexcel/{formId}:
 *   post:
 *     tags:
 *       - Task
 *     summary:  To convert excel to json
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: formId
 *         in: path
 *         type: string
 *         description: Pass formId
 *       - name: file
 *         in: formData
 *         type: file
 *         description: Upload the form excel file for JSON conversion
 *     responses:
 *       200:
 *         description: Successfully created
 */

// Get Admin Details filter by ID

/**
 * @swagger
 * /api/v1/admins/{id}:
 *   get:
 *     tags:
 *       - Admin
 *     summary:  To get list of admins and moderators based on admin id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass admin id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Admins
 */
/**
 * @swagger
 * /api/v1/workflowMangement/createWorkFlow:
 *   post:
 *     tags:
 *       - WorkflowManagement
 *     summary: To create a new workflow
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: Workflow
 *         description: Pass workflow object
 *         in: body
 *         required: true
 *         schema:
 *           $ref: '#/definitions/WorkflowManagement'
 *     responses:
 *       200:
 *         description: Successfully created
 */

/**
 * @swagger
 * /api/v1/workflowMangement/delete/{id}:
 *   delete:
 *     tags:
 *       - WorkflowManagement
 *     summary:  To delete a workflow based on id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Workflow object id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Successfully deleted
 */
/**
 * @swagger
 * /api/v1/workflowMangement/getAssigneeInfo/{assignmentStatus}/{assigneeLevel}/{taskId}/{groupid}/{loginName}:
 *   get:
 *     tags:
 *       - WorkflowManagement
 *     summary: To get assignee info and form
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: assignmentStatus
 *         description: Pass Approve/Reject
 *         in: path
 *         required: true
 *         type: string
 *       - name: assigneeLevel
 *         description: Pass level of workflow
 *         in: path
 *         required: true
 *         type: string
 *       - name: taskId
 *         description: Pass taskId
 *         in: path
 *         required: true
 *         type: string
 *       - name: groupid
 *         description: Pass departmentId
 *         in: path
 *         required: true
 *         type: string
 *       - name: loginName
 *         description: Pass loginName
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: WorkflowManagement
 */
/**
 * @swagger
 * /api/v1/workflowMangement/getWFById/{workFlowId}:
 *   get:
 *     tags:
 *       - WorkflowManagement
 *     summary: To get workflow info based on workflow Id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: workFlowId
 *         description: Pass workFlowId
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: WorkflowManagement
 */
/**
 * @swagger
 * /api/v1/workflowMangement/deptWiseWorkFlows/{pattern}/{deptId}/{loginType}/{limit}/{offset}:
 *   get:
 *     tags:
 *       - WorkflowManagement
 *     summary: To get workflow lost based on search  patter, dept Id and loginType
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: pattern
 *         description: Pass pattern of text to search
 *         in: path
 *         required: true
 *         type: string
 *       - name: deptId
 *         description: Pass department Id
 *         in: path
 *         required: true
 *         type: string
 *       - name: loginType
 *         description: Pass loginType(i.e 0,1,3,4)
 *         in: path
 *         required: true
 *         type: string
 *       - name: limit
 *         description: limit
 *         in: path
 *         required: true
 *         type: integer
 *       - name: offset
 *         description: offset
 *         in: path
 *         required: true
 *         type: integer
 *     responses:
 *       200:
 *         description: WorkflowManagement
 */
/**
 * @swagger
 * /api/v1/workflowMangement/editWorkFlow/{id}:
 *   put:
 *     tags:
 *       - WorkflowManagement
 *     summary: To update a particular workflow
 *     security:
 *       - bearerAuth: []
 *     produces: application/json
 *     parameters:
 *     - name: id
 *       description: Workflow id
 *       in: path
 *       required: true
 *       type: string
 *     - in: body
 *       name: Workflow object
 *       description: Fields for the workflow resource
 *       schema:
 *         type: string
 *         $ref: '#/definitions/WorkflowManagement'
 *     responses:
 *       200:
 *         description: Successfully updated
 */


/* DELETE /Admins/:id */

/**
 * @swagger
 * /api/v1/admins/{id}:
 *   delete:
 *     tags:
 *       - Admin
 *     summary:  To delete an admin based on admin id passed
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Admin id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Successfully deleted
 */


  /**
 * @swagger
 * /api/v1/admins/Update/{id}:
 *   put:
 *     tags:
 *       - Admin
 *     summary:  To update an admin based on admin id passed
 *     security:
 *       - bearerAuth: []
 *     produces: application/json
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: path
 *         type: String
 *       - name: data
 *         in: formData
 *         type: object 
 *         properties:      # Request parts
 *          username:            
 *           type: string
 *          name:            
 *           type: string
 *          email:           
 *           type: string
 *          departments:           
 *           type: array
 *           items:
 *            type: string
 *          imageurl:           
 *           type: string
 *          privilege:           
 *           type: array
 *           items:
 *            type: integer
 *          type:           
 *           type: array
 *           items:
 *            type: integer
 *          lastname:           
 *           type: string
 *          phone:           
 *           type: string
 *         description: Object to update admin
 *       - name: file
 *         in: formData
 *         type: file
 *         description: Image attachment for avatar
 *     responses:
 *       200:
 *         description: Successfully updated
 */

 /**
 * @swagger
 * /api/v1/admins/getGroupAdminsByDept/{departmentId}:
 *   get:
 *     tags:
 *       - Admin
 *     summary: To get group admins based on department Id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: departmentId
 *         description: Pass departmentId
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Admins
 */
 //Category




/**
* @swagger
* definitions:
*  CategoryView:
*     properties:
*       name:
*         type: string
*       description:
*         type: string
*       departmentId:
*         type: string
*       isDeleted:
*         type: boolean
*/




/**
* @swagger
* definitions:
*  Category:
*   properties:
*      name:
*       type: string
*      description:
*       type: string
*      departmentId:
*       type: string
*      isDeleted:
*       type: boolean
*      logo:
*       type: string
*      createdDateTime:
*       type: string
*/

/**
 * @swagger
 * /api/v1/activitylog/getAllActivities/{departmentId}/{type}/{fromdate}/{todate}/{limit}/{offset}:
 *   get:
 *     tags:
 *       - Activitylog
 *     summary: To get list of activities based on type and department id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: departmentId
 *         description: Pass departmentId
 *         in: path
 *         required: true
 *         type: string
 *       - name: type
 *         description: Pass type(form/users/devices)
 *         in: path
 *         required: true
 *         type: string
 *       - name: fromdate
 *         description: Pass starting date
 *         in: path
 *         required: true
 *         type: string
 *       - name: todate
 *         description: Pass end date
 *         in: path
 *         required: true
 *         type: string
 *       - name: limit
 *         description: limit
 *         in: path
 *         required: true
 *         type: integer
 *       - name: offset
 *         description: offset
 *         in: path
 *         required: true
 *         type: integer
 *     responses:
 *       200:
 *         description: Activitylog
 */

 
/**
 * @swagger
 * /api/v1/formszCategory/getCategoriesByView/{pattern}/{deptId}/{loginType}/{limit}/{offset}:
 *   get:
 *     tags:
 *       - CategoryView
 *     summary: To get list of categories based on text search and department id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: pattern
 *         description: Pass pattern of text to search
 *         in: path
 *         required: true
 *         type: string
 *       - name: deptId
 *         description: Pass department Id
 *         in: path
 *         required: true
 *         type: string
 *       - name: loginType
 *         description: Pass loginType(i.e 0,1,3,4)
 *         in: path
 *         required: true
 *         type: string
 *       - name: limit
 *         description: limit
 *         in: path
 *         required: true
 *         type: integer
 *       - name: offset
 *         description: offset
 *         in: path
 *         required: true
 *         type: integer
 *     responses:
 *       200:
 *         description: Category
 */

 /**
 * @swagger
 * /api/v1/formszCategory/getFormszCategoryById/{id}:
 *   get:
 *     tags:
 *       - Category
 *     summary: To get details of particular category
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass category id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Category
 */

/**
 * @swagger
 * /api/v1/formszCategory/addFormszCategory:
 *   post:
 *     tags:
 *       - Category
 *     summary: To create a new category
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: Category
 *         description: Pass category object
 *         in: body
 *         required: true
 *         schema:
 *           $ref: '#/definitions/Category'
 *     responses:
 *       200:
 *         description: Successfully created
 */
/**
 * @swagger
 * /api/v1/formszCategory/editCategory/{id}:
 *   put:
 *     tags:
 *       - Category
 *     summary: To update a particular category
 *     security:
 *       - bearerAuth: []
 *     produces: application/json
 *     parameters:
 *     - name: id
 *       description: Category id
 *       in: path
 *       required: true
 *       type: string
 *     - in: body
 *       name: Category
 *       description: Fields for the category resource
 *       schema:
 *         type: string
 *         $ref: '#/definitions/Category'
 *     responses:
 *       200:
 *         description: Successfully updated
 */


//To delete the category if not form is mapped to it

/**
 * @swagger
 * /api/v1/formszCategory/{id}:
 *   delete:
 *     tags:
 *       - Category
 *     summary: Deletes a single category if no form/template is attached to it.
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass id of the category to be deleted
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Successfully deleted
 */
 /**
 * @swagger
 * /api/v1/deviceManagement/deleteDevice/{id}:
 *   delete:
 *     tags:
 *       - DeviceManagement
 *     summary: Deletes a single device.
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass object id of the device to be deleted
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Successfully deleted
 */

//Departments
/**
* @swagger
* definitions:
*  Department:
*   properties:
*      name:
*       type: string
*      phone:
*       type: integer
*      email:
*       type: string
*      departments:
*       type: string
*      isActive:
*       type: boolean
*      isDeleted:
*       type: boolean
*      createdDateTime:
*       type: string
*      description:
*       type: string
*      groupadminList: 
*       type: array
*  	   userList:
*       type: array
*		   adminList: 
*       type: array
*/
/**
* @swagger
* definitions:
*  DepartmentView:
*   properties:
*      name:
*       type: string
*      createdDateTime:
*       type: string
*      description:
*       type: string
*/


/**
 * @swagger
 * /api/v1/department/getDepartments/{pattern}/{loginType}/{limit}/{offset}:
 *   get:
 *     tags:
 *       - DepartmentView
 *     summary: Returns departments based on text search and department of logged in user
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: pattern
 *         description: Pass pattern of text to search
 *         in: path
 *         required: true
 *         type: string
 *       - name: loginType
 *         description: Pass loginType(i.e 0,1,3,4)
 *         in: path
 *         required: true
 *         type: string
 *       - name: limit
 *         description: Pass limit
 *         in: path
 *         required: true
 *         type: integer
 *       - name: offset
 *         description: Pass offset
 *         in: path
 *         required: true
 *         type: integer
 *     responses:
 *       200:
 *         description: Department
 */
/**
 * @swagger
 * /api/v1/department/getDataForParticularRecord/{id}:
 *   get:
 *     tags:
 *       - Department
 *     summary: Returns department info based on id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass object id of the department
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Department
 */

/**
 * @swagger
 * /api/v1/department/removeAdminsinDept/{id}:
 *   put:
 *     tags:
 *       - Department
 *     summary: Updates a department by unmapping the admins
 *     produces: application/json
 *     parameters:
 *     - name: id
 *       description: Pass department id
 *       in: path
 *       required: true
 *       type: string
 *     - in: body
 *       name: Department
 *       description: List of admins and users to be unmapped
 *       schema:
 *         type: string
 *         $ref: '#/definitions/Department'
 *     responses:
 *       200:
 *         description: Successfully updated
 */
 
/* Get UnGroup List. */
 /**
 * @swagger
 * /api/v1/department/UMgrouplist:
 *   get:
 *     tags:
 *       - Department
 *     summary: Returns unmapped department list
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: Department
 */
/* Get All mapped or unmapped For TPCL List.
      @Umamaheswari
   */
 /**
 * @swagger
 * /api/v1/department/Allgrouplist:
 *   get:
 *     tags:
 *       - Department
 *     summary: Returns all departments
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: Department
 */
 
  // Get All UserGroups without pagination for filter activity. /
  /**
 * @swagger
 * /api/v1/department/getAllgrouplist:
 *   get:
 *     tags:
 *       - Department
 *     summary: Returns all departments without pagination for filter activity
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: Department
 */
 /**
 * @swagger
 * /api/v1/department/create:
 *   post:
 *     tags:
 *       - Department
 *     summary: Creates a new Department
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: Department
 *         description: Department object
 *         in: body
 *         required: true
 *         schema:
 *           $ref: '#/definitions/Department'
 *     responses:
 *       200:
 *         description: Successfully created
 */
/**
 * @swagger
 * /api/v1/department/{id}:
 *   get:
 *     tags:
 *       - Department
 *     summary: Returns department details of department id passed
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass department id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Department
 */
/**
 * @swagger
 * /api/v1/department/getDeptsForGA/{loginName}:
 *   get:
 *     tags:
 *       - Department
 *     summary: Returns departments to which the logged in user belongs
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: loginName
 *         description: Pass loginName
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Department
 */
/**
 * @swagger
 * /api/v1/deviceManagement/getDeviceList/{dept}/{adminType}:
 *   get:
 *     tags:
 *       - DeviceManagement
 *     summary: Returns device list for a particular department and admin type
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: dept
 *         description: Pass departmentId(pass "All" for root adminType)
 *         in: path
 *         required: true
 *         type: string
 *       - name: adminType
 *         description: Pass adminType(0,1)
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: DeviceManagement
 */
/**
 * @swagger
 * /api/v1/deviceManagement/getDeviceListByStatus/{status}:
 *   get:
 *     tags:
 *       - DeviceManagement
 *     summary: Returns device list for a particular status
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: status
 *         description: Pass status(Approved/Pending/Rejected/Unauthorized/Suspended)
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: DeviceManagement
 */
/**
 * @swagger
 * /api/v1/deviceManagement/deviceStatus/{id}:
 *   put:
 *     tags:
 *       - DeviceManagement
 *     summary: Updates the device status(departmentId and status)
 *     security:
 *       - bearerAuth: []
 *     produces: application/json
 *     parameters:
 *     - name: id
 *       description: Device object id
 *       in: path
 *       required: true
 *       type: string
 *     - in: body
 *       name: DeviceModel
 *       description: Model for device management
 *       schema:
 *         type: string
 *         $ref: '#/definitions/DeviceManagement'
 *     responses:
 *       200:
 *         description: Successfully updated
 */
/**
 * @swagger
 * /api/v1/department/Update/{id}:
 *   put:
 *     tags:
 *       - Department
 *     summary: Updates a single department
 *     security:
 *       - bearerAuth: []
 *     produces: application/json
 *     parameters:
 *     - name: id
 *       description: Department id
 *       in: path
 *       required: true
 *       type: string
 *     - in: body
 *       name: Department
 *       description: Fields for the Department resource
 *       schema:
 *         type: string
 *         $ref: '#/definitions/Department'
 *     responses:
 *       200:
 *         description: Successfully updated
 */

  /* DELETE department using id */

  /**
 * @swagger
 * /api/v1/department/delete/{id}:
 *   delete:
 *     tags:
 *       - Department
 *     summary: Deletes a department based on department id passed
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass department id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Successfully deleted
 */
/**
 * @swagger
 * /api/v1/department/getdeptInformation/{id}:
 *   get:
 *     tags:
 *       - Department
 *     summary: Returns department info
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass deptId
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Department
 */
//Forms
/**
* @swagger
* definitions:
*  Formsz:
*   properties:
*      name:
*       type: string
*      version:
*       type: string
*      formType:
*       type: string
*      createdTime:
*       type: string
*      createdBy:
*       type: string
*      isVisible:
*       type: boolean
*      category:
*       type: string
*      urlAttachment:
*       type: string
*      isoNumber:
*       type: string
*      alternativeMailid:
*       type: string
*      allocatedUsers:
*       type: array
*      formzCategory:
*       type: array
*      departmentId:
*       type: string
*      generatedIdForFileAttachment:
*       type: array
*      shareGroup:
*       type: array
*      locationField:
*       type: array
*      templateoriginalName:
*       type: string
*      displayField:
*       type: array
*      requiredField:
*       type: array
*      allocateduserGroups:
*       type: array
*      allocatedcategories:
*       type: array
*      dependentFields:
*       type: array
*      mandatoryFields:
*       type: array
*      isAllowMap:
*       type: boolean
*      geoFields:
*       type: array
*      description:
*       type: string
*      lastModifiedBy:
*       type: string
*      lastModifiedDate:
*       type: string
*      workInstruction:
*       type: string
*      references:
*       type: string
*      isMediaAvailable:
*       type: boolean
*/
/**
* @swagger
* definitions:
*  FormszView:
*   properties:
*      name:
*       type: string
*      createdTime:
*       type: string
*      formType:
*       type: string
*      isVisible:
*       type: boolean
*      category:
*       type: string
*      departmentId:
*       type: string
*      formzCategory:
*       type: array
*/
/**
 * @swagger
 * /api/v1/formsz/isFormszexits/{name}:
 *   get:
 *     tags:
 *       - Formsz
 *     summary: Returns true if form with same name exists
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: name
 *         description: Pass form name
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Formsz
 */
/**
 * @swagger
 * /api/v1/formsz/create:
 *   post:
 *     tags:
 *       - Formsz
 *     summary: Creates a new form
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: Form object
 *         description: Form object along with skeleton
 *         in: body
 *         required: true
 *         schema:
 *           $ref: '#/definitions/Formsz'
 *     responses:
 *       200:
 *         description: Successfully created
 */
/**
 * @swagger
 * /api/v1/formsz/formDownloadAsExcel/{formId}/{formName}:
 *   get:
 *     tags:
 *       - Formsz
 *     summary: Downloads the given form as excel sheet
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: formId
 *         description: Pass formId
 *         in: path
 *         required: true
 *         type: string
 *       - name: formName
 *         description: Pass formName
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Formsz
 */
/**
 * @swagger
 * /api/v1/formsz/formSkeleton/{formId}/{recordId}/{requireFormSkeleton}/{recordstatus}/{formversion}/{taskId}/{assignmentId}/{username}/{fetchType}:
 *   get:
 *     tags:
 *       - Formsz
 *     summary: Each time the form Skelton is fetched in Mobile ,this service will be called.
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: formId
 *         description: Pass formId
 *         in: path
 *         required: true
 *         type: string
 *       - name: recordId
 *         description: Pass recordId
 *         in: path
 *         required: true
 *         type: string
 *       - name: requireFormSkeleton
 *         description: Pass true or false if formskeleton is required or not
 *         in: path
 *         required: true
 *         type: string
 *       - name: recordstatus
 *         description: Pass recordstatus
 *         in: path
 *         required: true
 *         type: string
 *       - name: formversion
 *         description: Pass formversion
 *         in: path
 *         required: true
 *         type: string
 *       - name: taskId
 *         description: Pass taskId
 *         in: path
 *         required: true
 *         type: string
 *       - name: assignmentId
 *         description: Pass assignmentId
 *         in: path
 *         required: true
 *         type: integer
 *       - name: username
 *         description: Pass username
 *         in: path
 *         required: true
 *         type: integer
 *       - name: fetchType
 *         description: Pass fetchType
 *         in: path
 *         required: true
 *         type: integer
 *     responses:
 *       200:
 *         description: Formsz
 */
/**
 * @swagger
 * /api/v1/formsz/getformszlists/{page}/{pattern}/{deptId}/{loginType}/{loginName}/{templateType}/{limit}/{offset}:
 *   get:
 *     tags:
 *       - FormszView
 *     summary: To get list of forms based on text search and department id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: page
 *         description: Pass page i.e form or template to search accordingly
 *         in: path
 *         required: true
 *         type: string
 *       - name: pattern
 *         description: Pass pattern of text to search
 *         in: path
 *         required: true
 *         type: string
 *       - name: deptId
 *         description: Pass department Id
 *         in: path
 *         required: true
 *         type: string
 *       - name: loginType
 *         description: Pass loginType(i.e 0,1,3,4)
 *         in: path
 *         required: true
 *         type: string
 *       - name: loginName
 *         description: Pass name of logged in user
 *         in: path
 *         required: true
 *         type: string
 *       - name: templateType
 *         description: Pass templateType i.e public or private
 *         in: path
 *         required: true
 *         type: string
 *       - name: limit
 *         description: limit
 *         in: path
 *         required: true
 *         type: integer
 *       - name: offset
 *         description: offset
 *         in: path
 *         required: true
 *         type: integer
 *     responses:
 *       200:
 *         description: Formsz
 */
/**
 * @swagger
 * /api/v1/formsz/{id}:
 *   get:
 *     tags:
 *       - Formsz
 *     summary: To get form data and form skeleton of a particular form
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass form id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Formsz
 */

/**
 * @swagger
 * /api/v1/formsz/{id}:
 *   put:
 *     tags:
 *       - Formsz
 *     summary: Updates a single form
 *     security:
 *       - bearerAuth: []
 *     produces: application/json
 *     parameters:
 *     - name: id
 *       description: Form id
 *       in: path
 *       required: true
 *       type: string
 *     - in: body
 *       name: Form data
 *       description: Form object along with skeleton
 *       schema:
 *         type: string
 *         $ref: '#/definitions/Formsz'
 *     responses:
 *       200:
 *         description: Successfully updated
 */
/**
* @swagger
* definitions:
*  Project:
*   properties:
*      name:
*       type: string
*      aliasName:
*       type: string
*      zone:
*       type: string
*      description:
*       type: string
*      category:
*       type: string
*      startDate:
*       type: string
*      endDate:
*       type: string
*      remarks1:
*       type: string
*      remarks2:
*       type: string
*      createdBy:
*       type: string
*      departmentId:
*       type: string
*      groupAdmins:
*       type: array
*      createdDateTime:
*       type: string
*      isDeleted:
*       type: boolean
*/
/**
* @swagger
* definitions:
*  ProjectView:
*   properties:
*      name:
*       type: string
*      description:
*       type: string
*      category:
*       type: string
*      startDate:
*       type: string
*      endDate:
*       type: string
*      createdBy:
*       type: string
*      departmentId:
*       type: string
*      groupAdmins:
*       type: array
*      createdDateTime:
*       type: string
*      isDeleted:
*       type: boolean
*/
/**
 * @swagger
 * /api/v1/projects/addProject:
 *   post:
 *     tags:
 *       - Project
 *     summary: Creates a new project
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: Project object
 *         description: Project object
 *         in: body
 *         required: true
 *         schema:
 *           $ref: '#/definitions/Project'
 *     responses:
 *       200:
 *         description: Successfully created
 */
/**
 * @swagger
 * /api/v1/projects/getProjects/{pattern}/{deptId}/{loginType}/{adminId}/{limit}/{offset}:
 *   get:
 *     tags:
 *       - ProjectView
 *     summary: To get list of projects based on text search and department id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: pattern
 *         description: Pass pattern of text to search
 *         in: path
 *         required: true
 *         type: string
 *       - name: deptId
 *         description: Pass department Id
 *         in: path
 *         required: true
 *         type: string
 *       - name: loginType
 *         description: Pass loginType(i.e 0,1,3,4)
 *         in: path
 *         required: true
 *         type: string
 *       - name: adminId
 *         description: Pass adminId
 *         in: path
 *         required: true
 *         type: string
 *       - name: limit
 *         description: limit
 *         in: path
 *         required: true
 *         type: integer
 *       - name: offset
 *         description: offset
 *         in: path
 *         required: true
 *         type: integer
 *     responses:
 *       200:
 *         description: Project
 */
/**
 * @swagger
 * /api/v1/projects/getProjectById/{projectId}:
 *   get:
 *     tags:
 *       - Formsz
 *     summary: Fetches project details by id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: projectId
 *         description: Pass projectId
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Project
 */
/**
 * @swagger
 * /api/v1/projects/updateProject/{projectid}:
 *   put:
 *     tags:
 *       - Project
 *     summary: Updates a single project by id
 *     security:
 *       - bearerAuth: []
 *     produces: application/json
 *     parameters:
 *     - name: projectid
 *       description: Pass projectid
 *       in: path
 *       required: true
 *       type: string
 *     - in: body
 *       name: Project data
 *       description: project object
 *       schema:
 *         type: string
 *         $ref: '#/definitions/Project'
 *     responses:
 *       200:
 *         description: Successfully updated
 */
/**
 * @swagger
 * /api/v1/projects/deleteProject/{id}:
 *   delete:
 *     tags:
 *       - Project
 *     summary: To delete a project
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Project id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Successfully deleted
 */

 /**
* @swagger
* definitions:
*  User:
*   properties:
*      username:
*       type: string
*      lastname:
*       type: string
*      password:
*       type: string
*      name:
*       type: string
*      type:
*       type: integer
*      email:
*       type: string
*      phone:
*       type: string
*      departments:
*       type: array
*      isDeleted:
*       type: boolean
*      adminType:
*       type: string
*      privilege:
*       type: array
*      imageurl:
*       type: string
*      selectedGroupList:
*       type: array
*      isUserLocatorActive:
*       type: boolean
*      createdDateTime:
*       type: string
*      adminlist:
*       type: array
*      createdBy:
*       type: string
*      createdByMailID:
*       type: string
*      isFirstLogin:
*       type: boolean
*      deviceDetails:
*       type: array
*      lastLoggedInTime:
*       type: string
*/
/**
* @swagger
* definitions:
*  UserView:
*   properties:
*      username:
*       type: string
*      departments:
*       type: array
*      email:
*       type: string
*      type:
*       type: integer
*      createdDateTime:
*       type: string
*/
/**
 * @swagger
 * /api/v1/users/xlsxtojsonuser:
 *   post:
 *     tags:
 *       - User
 *     summary: Upload an xlsx file with user data
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: file
 *         description: Pass user objects passed form excel to json converted file
 *         in: formData
 *         required: true
 *         type: file
 *         schema:
 *           $ref: '#/definitions/User'
 *     responses:
 *       200:
 *         description: Successfully created
 */
/**
 * @swagger
 * /api/v1/users/createUserFromFile:
 *   post:
 *     tags:
 *       - User
 *     summary: To create new users from file
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: user objects
 *         description: Pass user objects passed form excel to json converted file
 *         in: body
 *         required: true
 *         schema:
 *           $ref: '#/definitions/User'
 *     responses:
 *       200:
 *         description: Successfully created
 */

/**
 * @swagger
 * /api/v1/users/getusernames:
 *   get:
 *     tags:
 *       - User
 *     summary: Fetches usernames
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: User
 */
/**
 * @swagger
 * /api/v1/users/getUsersByType/{type}:
 *   get:
 *     tags:
 *       - User
 *     summary: Fetches usernames
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: dept
 *         description: Pass type(1,2,3,4,5)
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: User
 */
/**
 * @swagger
 * /api/v1/users/getusersgroupadmin/{dept}:
 *   get:
 *     tags:
 *       - User
 *     summary: Fetches users based on department id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: dept
 *         description: Pass department id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: User
 */
/**
 * @swagger
 * /api/v1/users/getgroupadmins:
 *   get:
 *     tags:
 *       - User
 *     summary: Fetches group admins
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: User
 */
/**
 * @swagger
 * /api/v1/users/getUsers/{page}/{pattern}/{deptId}/{loginType}/{loginName}/{limit}/{offset}:
 *   get:
 *     tags:
 *       - UserView
 *     summary: To get list of users based on text search and department id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: page
 *         description: Pass page i.e admin or user to search accordingly
 *         in: path
 *         required: true
 *         type: string
 *       - name: pattern
 *         description: Pass pattern of text to search
 *         in: path
 *         required: true
 *         type: string
 *       - name: deptId
 *         description: Pass department Id
 *         in: path
 *         required: true
 *         type: string
 *       - name: loginType
 *         description: Pass loginType(i.e 0,1,3,4)
 *         in: path
 *         required: true
 *         type: string
 *       - name: loginName
 *         description: Pass name of logged in user
 *         in: path
 *         required: true
 *         type: string
 *       - name: limit
 *         description: limit
 *         in: path
 *         required: true
 *         type: integer
 *       - name: offset
 *         description: offset
 *         in: path
 *         required: true
 *         type: integer
 *     responses:
 *       200:
 *         description: User
 */
/**
 * @swagger
 * /api/v1/users/create:
 *   post:
 *     tags:
 *       - User
 *     summary: To create a user
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: data
 *         in: formData
 *         type: object 
 *         properties:      # Request parts
 *          username:            
 *           type: string
 *          name:            
 *           type: string
 *          email:           
 *           type: string
 *          departments:           
 *           type: array
 *           items:
 *            type: string
 *          imageurl:           
 *           type: string
 *          privilege:           
 *           type: array
 *           items:
 *            type: integer
 *          type:           
 *           type: array
 *           items:
 *            type: integer
 *          lastname:           
 *           type: string
 *          phone:           
 *           type: string
 *         description: Object to create user
 *       - name: image
 *         in: formData
 *         type: file
 *     responses:
 *       '200':
 *        description: Successfully created
 */
/**
 * @swagger
 * /api/v1/formsz/shareForm:
 *   post:
 *     tags:
 *       - Formsz
 *     summary: To share a form
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: departmentId
 *         in: body
 *         type: string 
 *       - name: formId
 *         in: body
 *         type: string
 *       - name: formName
 *         in: body
 *         type: string
 *     responses:
 *       '200':
 *        description: Successfully created
 */

/**
 * @swagger
 * /api/v1/records/getRecords:
 *   post:
 *     tags:
 *       - Records
 *     summary: To get records for a form/assignment
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: formName
 *         in: body
 *         type: string 
 *       - name: formId
 *         in: body
 *         type: string
 *       - name: id
 *         in: body
 *         type: string
 *       - name: limit
 *         in: body
 *         type: integer
 *       - name: name
 *         in: body
 *         type: string
 *       - name: placeOfRecord
 *         in: body
 *         type: string
 *       - name: skipCount
 *         in: body
 *         type: string
 *       - name: status
 *         in: body
 *         type: string
 *       - name: taskId
 *         in: body
 *         type: string
 *     responses:
 *       '200':
 *        description: Successfully fetched
 */
/**
 * @swagger
 * /api/v1/formsz/getDownloadedFormInfo/{formId}:
 *   get:
 *     tags:
 *       - Formsz
 *     summary: To get details of a particular form downloaded
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: formId
 *         description: Pass formId
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Formsz
 */
/**
 * @swagger
 * /api/v1/formsz/getVersions/{formId}:
 *   get:
 *     tags:
 *       - Formsz
 *     summary: To get versions of a particular form
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: formId
 *         description: Pass formId
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Formsz
 */
/**
 * @swagger
 * /api/v1/formsz/importFormAsTemplate:
 *   post:
 *     tags:
 *       - Formsz
 *     summary: To import form as template
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: formId
 *         description: Pass formId
 *         in: body
 *         required: true
 *         type: string
 *       - name: categories
 *         description: Pass categories
 *         in: body
 *         required: true
 *         type: array
 *       - name: formName
 *         description: Pass new form name 
 *         in: body
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Formsz
 */
/**
 * @swagger
 * /api/v1/users/{id}:
 *   get:
 *     tags:
 *       - User
 *     summary: To get details of a particular user
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass user id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: User
 */
/**
 * @swagger
 * /api/v1/users/Update/{id}:
 *   put:
 *     tags:
 *       - User
 *     summary: To update a particular user
 *     security:
 *       - bearerAuth: []
 *     produces: application/json
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: path
 *         type: String
 *       - name: data
 *         in: formData
 *         type: object 
 *         properties:      # Request parts
 *          username:            
 *           type: string
 *          name:            
 *           type: string
 *          email:           
 *           type: string
 *          departments:           
 *           type: array
 *           items:
 *            type: string
 *          imageurl:           
 *           type: string
 *          privilege:           
 *           type: array
 *           items:
 *            type: integer
 *          type:           
 *           type: array
 *           items:
 *            type: integer
 *          lastname:           
 *           type: string
 *          phone:           
 *           type: string
 *         description: Object to update user
 *       - name: image
 *         in: formData
 *         type: file
 *     responses:
 *       '200':
 *        description: Successfully updated
 */
/**
 * @swagger
 * /api/v1/users/{id}:
 *   delete:
 *     tags:
 *       - User
 *     summary: To delete a user
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: User id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Successfully deleted
 */
/**
* @swagger
* definitions:
*  Task:
*   properties:
*      name:
*       type: string
*      users:
*       type: array
*      groupAdminId:
*       type: string
*      description:
*       type: string
*      projectID:
*       type: string
*      startDate:
*       type: string
*      endDate:
*       type: string
*      taskType:
*       type: boolean
*      isPrepopAttached:
*       type: boolean
*      formzCategory:
*       type: array
*      createdBy:
*       type: string
*      departmentId:
*       type: string
*      Comments:
*       type: string
*      createdDateTime:
*       type: string
*      isDeleted:
*       type: boolean
*      isClosed:
*       type: boolean
*      lastDataReqTime:
*       type: string
*      Date:
*       type: string
*      isReassign:
*       type: boolean
*      vendor:
*       type: string
*      workAssignmentLevel:
*       type: integer
*      workFlowAssignedTo:
*       type: string
*      workflowName:
*       type: string
*      workflowAssignedBy:
*       type: object
*      workflowStatus:
*       type: string
*      statusOfTheTask:
*       type: string
*      assignedUsers:
*       type: array
*      assignedFormsz:
*       type: array
*      assignedGroupadmin:
*       type: array
*      assigned:
*       type: array
*      isAllowMap:
*       type: boolean
*      workInstruction:
*       type: string
*/
/**
 * @swagger
 * /api/v1/tasks/updateTaskAssignment/{id}:
 *   put:
 *     tags:
 *       - Task
 *     summary: To update a particular task assignment
 *     security:
 *       - bearerAuth: []
 *     produces: application/json
 *     parameters:
 *     - name: id
 *       description: Pass task assignment id
 *       in: path
 *       required: true
 *       type: string
 *     - in: body
 *       name: Task object
 *       description: Pass updated task assignment object
 *       schema:
 *         type: string
 *         $ref: '#/definitions/Task'
 *     responses:
 *       200:
 *         description: Successfully updated
 */
/**
 * @swagger
 * /api/v1/tasks/deleteTaskAssignment/{id}:
 *   get:
 *     tags:
 *       - Task
 *     summary: To delete a task assignment
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass task assih=gnment id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Task
 */
/**
 * @swagger
 * /api/v1/tasks/getUsersAndFormsAssinegdToTask/{taskid}:
 *   get:
 *     tags:
 *       - Task
 *     summary: To get users and forms assigned to a task
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: task
 *         description: Pass task  id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Task
 */
/**
 * @swagger
 * /api/v1/tasks/taskAssignment/{id}:
 *   get:
 *     tags:
 *       - Task
 *     summary: To get info of a task assignment
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass task assignment id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Task
 */
/**
 * @swagger
 * /api/v1/tasks/getTaskBasicInfo/{id}:
 *   get:
 *     tags:
 *       - Task
 *     summary: To get info of a task
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Pass task id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Task
 */

/**
 * @swagger
 * /api/v1/tasks/addOrDeletePrepopRecords:
 *   post:
 *     tags:
 *       - Task
 *     summary: To add or delete prepop records
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: addedRecords
 *         in: body
 *         type: array
 *       - name: assignmentId
 *         in: body
 *         type: string 
 *       - name: assignmentName
 *         in: body
 *         type: string
 *       - name: deletedRecords
 *         in: body
 *         type: array
 *       - name: formId
 *         in: body
 *         type: string 
 *       - name: formName
 *         in: body
 *         type: string 
 *       - name: taskId
 *         in: body
 *         type: string 
 *     responses:
 *       200:
 *         description: Successfully fetched
 */

/**
 * @swagger
 * /api/v1/tasks/getFormsOfCat:
 *   post:
 *     tags:
 *       - Task
 *     summary: To get forms based on catgeories and department id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: data
 *         in: body
 *         type: object 
 *         properties:      # Request parts
 *          cats:            
 *           type: array
 *           items:
 *            type: string
 *          deptid:            
 *           type: string
 *     responses:
 *       200:
 *         description: Successfully fetched
 */
/**
 * @swagger
 * /api/v1/tasks/getAssignedTask/{taskId}:
 *   get:
 *     tags:
 *       - Task
 *     summary: To get task assignments for particular task
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: taskId
 *         description: Pass task id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Task
 */

/**
 * @swagger
 * /api/v1/tasks/getUsers/{departmentId}:
 *   get:
 *     tags:
 *       - Task
 *     summary: To get users belonging to particular department
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: departmentId
 *         description: Pass departmentId
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Task
 */
/**
 * @swagger
 * /api/v1/tasks/getTasksnWF/{username}/{limit}/{offset}:
 *   get:
 *     tags:
 *       - Task
 *     summary: To get tasks if workflow is assigned
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: username
 *         description: Pass username
 *         in: path
 *         required: true
 *         type: string
 *       - name: limit
 *         description: limit
 *         in: path
 *         required: true
 *         type: integer
 *       - name: offset
 *         description: offset
 *         in: path
 *         required: true
 *         type: integer
 *     responses:
 *       200:
 *         description: Task
 */
/**
 * @swagger
 * /api/v1/tasks/createTask:
 *   post:
 *     tags:
 *       - Task
 *     summary: To create a new task
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: Task Object
 *         description: Pass task object
 *         in: body
 *         required: true
 *         schema:
 *           $ref: '#/definitions/Task'
 *     responses:
 *       200:
 *         description: Successfully created
 */
/**
 * @swagger
 * /api/v1/tasks/getTasks/{pattern}/{deptId}/{loginName}/{loginType}/{projectID}/{limit}/{offset}:
 *   get:
 *     tags:
 *       - CategoryView
 *     summary: To get list of categories based on text search and department id
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: pattern
 *         description: Pass pattern of text to search
 *         in: path
 *         required: true
 *         type: string
 *       - name: deptId
 *         description: Pass department Id
 *         in: path
 *         required: true
 *         type: string
 *       - name: loginName
 *         description: Pass name of user logged in
 *         in: path
 *         required: true
 *         type: string
 *       - name: loginType
 *         description: Pass loginType(i.e 0,1,3,4)
 *         in: path
 *         required: true
 *         type: string
 *       - name: projectID
 *         description: Pas project ID if any
 *         in: path
 *         required: true
 *         type: string
 *       - name: limit
 *         description: limit
 *         in: path
 *         required: true
 *         type: integer
 *       - name: offset
 *         description: offset
 *         in: path
 *         required: true
 *         type: integer
 *     responses:
 *       200:
 *         description: Category
 */
/**
 * @swagger
 * /api/v1/tasks/addTaskAssignment:
 *   post:
 *     tags:
 *       - Task
 *     summary: To create a new task assignment
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: Task assignment Object
 *         description: Pass task assignment object
 *         in: body
 *         required: true
 *         schema:
 *           $ref: '#/definitions/Task'
 *     responses:
 *       200:
 *         description: Successfully created
 */
/**
 * @swagger
 * /api/v1/tasks/deleteTask/{id}:
 *   delete:
 *     tags:
 *       - Task
 *     summary: To delete a task
 *     security:
 *       - bearerAuth: []
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: id
 *         description: Task id
 *         in: path
 *         required: true
 *         type: string
 *     responses:
 *       200:
 *         description: Successfully deleted
 */
/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   put:
 *     tags:
 *       - Task
 *     summary: To update a particular task
 *     security:
 *       - bearerAuth: []
 *     produces: application/json
 *     parameters:
 *     - name: id
 *       description: Pass task id
 *       in: path
 *       required: true
 *       type: string
 *     - in: body
 *       name: Task object
 *       description: Pass updated task object
 *       schema:
 *         type: string
 *         $ref: '#/definitions/Task'
 *     responses:
 *       200:
 *         description: Successfully updated
 */