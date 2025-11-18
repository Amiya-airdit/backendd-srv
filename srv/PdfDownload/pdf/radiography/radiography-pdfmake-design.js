// playground requires you to assign document definition to a variable called dd

var dd = {
	"pageMargins": [25, 30, 35, 30],
	"pageOrientation": "landscape",
	"pageSize": "A1",
	"info": {
		"title": "ThinkGas",
		"author": "MM",
		"subject": "Activity Reports",
		"keywords": "ThinkGas"
	},
	"content": [{
		"style": "pipebook",
		"table": {
			"widths": ["*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*", "*"],
			"body": [
				[{
					"image": "data:image/png;base64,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",
					"alignment": "center",
					"margin": [0, 10, 0, 10],
					"fit": [120, 120],
					"border": [true, true, true, true]
				}, {
					"text": "RADIOGRAPHY TEST REPORT",
					"fontSize": 20,
					"bold": true,
					"colSpan": 11,
					"alignment": "center",
					"margin": [0, 40, 0, 0],
					"border": [true, true, true, true],
					"id": "Record1"
				}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {
					"text": "",
					"alignment": "center",
					"margin": [0, 10, 0, 10],
					"border": [true, true, true, true]
				}],
				[{
					"text": "Project Name",
					"bold": true,
					"border": [true, true, false, false],
					"colSpan": 2
				}, {}, {
					"text": ": Pipeline projects",
					"border": [false, false, true, false],
					"colSpan": 11
				}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}],
				[{
					"text": "Client",
					"bold": true,
					"border": [true, false, false, false],
					"colSpan": 2
				}, {}, {
					"text": ": Client",
					"colSpan": 11,
					"border": [false, false, true, false]
				}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}],
				[{
					"text": "Execution Partner:",
					"bold": true,
					"border": [true, false, false, false],
					"colSpan": 2
				}, {}, {
					"text": ": ExecutionP",
					"colSpan": 5
				}, {}, {}, {}, {}, {
				    text:"NDT Agency",
				    bold:true
				}, {
				    "text":": ",
				    "colSpan":5,
				    border:[false,false,true,false]
				}, {}, {}, {}, {}],
				[{
					"text": "Contractor",
					"bold": true,
					"border": [true, false, false, false],
					"colSpan": 2
				}, {}, {
					"text": ": M/s Aneri Constructions Pvt.Ltd",
					"colSpan": 5,
					"border": [false, false, false, false]
				}, {}, {}, {}, {}, {
					"text": "Doc. No.",
					"bold": true,
					"border": [false, false, false, false]
				}, {
					"text": ":  ",
					"colSpan": 5,
					"border": [false, false, true, false]
				}, {}, {}, {}, {}],
				[{
					"text": "Reference standard",
					"bold": true,
					"border": [true, false, false, false],
					"colSpan": 2
				}, {}, {
					"text": ": Reference standard1",
					"colSpan": 5,
					"border": [false, false, false, false]
				}, {}, {}, {}, {}, {
					"text": "Report No.",
					"bold": true,
					"border": [false, false, false, false]
				}, {
					"text": ": 2",
					"colSpan": 5,
					"border": [false, false, true, false]
				}, {}, {}, {}, {}],
				[{
					"text": "Radiation source",
					"bold": true,
					"border": [true, false, false, false],
					"colSpan": 2
				}, {}, {
					"text": ": RS1",
					"colSpan": 5,
					"border": [false, false, false, false]
				}, {}, {}, {}, {}, {
					"text": "Date",
					"bold": true,
					"border": [false, false, false, false]
				}, {
					"text": ": 6-4-2020",
					"colSpan": 5,
					"border": [false, false, true, false]
				}, {}, {}, {}, {}],
				[{
					"text": "Film type",
					"bold": true,
					"border": [true, false, false, false],
					"colSpan": 2
				}, {}, {
					"text": ": Aluminium",
					"colSpan": 5,
					"border": [false, false, false, false]
				}, {}, {}, {}, {}, {
					"text": "WPS No.",
					"bold": true,
					"border": [false, false, false, false]
				}, {
					"text": ": 2",
					"colSpan": 5,
					"border": [false, false, true, false]
				}, {}, {}, {}, {}],
				[{
					"text": "Type of Panetrameter",
					"bold": true,
					"border": [true, false, false, false],
					"colSpan": 2
				}, {}, {
					"text": ": 1",
					"colSpan": 5,
					"border": [false, false, false, false]
				}, {}, {}, {}, {}, {
					"text": "Density",
					"bold": true,
					"border": [false, false, false, false]
				}, {
					"text": ": 2 to 3.5",
					"colSpan": 5,
					"border": [false, false, true, false]
				}, {}, {}, {}, {}],
				[{
					"text": "Sensitivity",
					"bold": true,
					"border": [true, false, false, false],
					"colSpan": 2
				}, {}, {
					"text": ": 1",
					"colSpan": 5,
					"border": [false, false, false, false]
				}, {}, {}, {}, {}, {
					"text": "Method",
					"bold": true,
					"border": [false, false, false, false]
				}, {
					"text": ": DWSI",
					"colSpan": 5,
					"border": [false, false, true, false]
				}, {}, {}, {}, {}],
				[{
					"text": "Pipe Size & Specification",
					"bold": true,
					"border": [true, false, false, true],
					"colSpan": 2
				}, {}, {
					"text": ": API 5L,X52,PSL4",
					"colSpan": 11,
					"border": [false, false, true, true]
				}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}
				],
				[{
					"text": "Sr. No.",
					"alignment": "center",
					"border": [true, true, true, true]
				}, {
				    "text": "Joint No.",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}, {
				    "text": "Segment",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}, {
					"text": "Welder No.",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}, {
					"text": "Observation",
					"colSpan": 4,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {}, {
					"text": "Type of Repair",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}],
				[{
					"text": 1,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {
					"text": "JN3",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}, {
					"text": "AB,CD",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}, {
					"text": "1",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}, {
					"text": "all good",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan": 4
				}, {}, {}, {}, {
					"text": "radiography completed",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}],
				[{
					"text": 2,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {
					"text": "JN2",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}, {
					"text": "BC,CD,DA",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}, {
					"text": "2",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}, {
					"text": "radiography 1",
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan": 4
				}, {}, {}, {}, {
					"text": null,
					"alignment": "center",
					"border": [true, true, true, true],
					"colSpan":2
				}, {}],
				[{
					"text": "PROGRESS",
					"bold": true,
					"colSpan": 13,
					"border": [true, true, true, true]
				}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}],
				[{
					"text": " ",
					"colSpan": 3,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {
					"text": "15-3-2020 to 1-4-2020",
					"bold": true,
					"colSpan": 4,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {}, {
					"text": "Before 15-3-2020",
					"bold": true,
					"colSpan": 3,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {
					"text": "CUMULATIVE",
					"bold": true,
					"alignment": "center",
					"colSpan": 3,
					"border": [true, true, true, true]
				}, {}, {}],
				[{
					"text": "ACCEPTED JOINT (Nos)",
					"bold": true,
					"colSpan": 3,
					"border": [true, true, true, true]
				}, {}, {}, {
					"text": 3,
					"colSpan": 4,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {}, {
					"text": 0,
					"colSpan": 3,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {
					"text": 3,
					"alignment": "center",
					"colSpan": 3,
					"border": [true, true, true, true]
				}, {}, {}],
				[{
					"text": "REPAIR JOINT (Nos)",
					"bold": true,
					"colSpan": 3,
					"border": [true, true, true, true]
				}, {}, {}, {
					"text": 1,
					"colSpan": 4,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {}, {
					"text": 0,
					"colSpan": 3,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {
					"text": 1,
					"alignment": "center",
					"colSpan": 3,
					"border": [true, true, true, true]
				}, {}, {}],
				[{
					"text": "REPAIR ACCEPTED JOINT (Nos)",
					"colSpan": 3,
					"bold": true,
					"border": [true, true, true, true]
				}, {}, {}, {
					"text": 1,
					"colSpan": 4,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {}, {
					"text": 0,
					"colSpan": 3,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {
					"text": 1,
					"alignment": "center",
					"colSpan": 3,
					"border": [true, true, true, true]
				}, {}, {}],
				[{
					"text": " ",
					"bold": true,
					"colSpan": 13,
					"border": [true, true, true, true]
				}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}],
				[{
					"text": "Contractor",
					"alignment": "center",
					"bold": true,
					"colSpan": 7,
					"border": [true, true, true, true]
				}, {}, {}, {}, {}, {}, {}, {
				    "text": "Execution Partner",
					"alignment": "center",
					"bold": true,
					"colSpan": 6,
					"border": [true, true, true, true]
				}, {}, {}, {}, {}, {}],
				[{
					"text": "Sign :",
					"bold": true,
					"border": [true, true, false, true]
				}, {
					"image": "data:image/png;base64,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",
					"fit": [140, 140],
					"border": [true, true, true, true],
					"alignment": "center",
					"colSpan": 6
				}, {}, {}, {}, {}, {}, {
				    "image": "data:image/png;base64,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",
					"fit": [140, 140],
					"border": [true, true, true, true],
					"alignment": "center",
					"colSpan": 6
				}, {}, {}, {}, {}, {}],
				[{
					"text": "Name :",
					"bold": true,
					"border": [true, true, false, true]
				}, {
					"text": "Katkam",
					"colSpan": 6,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {}, {}, {}, {
					"text": "ExecutionP",
					"colSpan": 6,
					"alignment": "center",
					"border": [true, true, true, true]
				}, {}, {}, {}, {}, {}],
				[{
					"text": "Date :",
					"bold": true,
					"border": [true, true, false, true]
				}, {
					"text": "31-3-2020",
					"alignment": "center",
					"bold": true,
					"colSpan": 6,
					"border": [true, true, true, true]
				}, {}, {}, {}, {}, {}, {
					"text": "15-3-2020 to 1-4-2020",
					"alignment": "center",
					"bold": true,
					"colSpan": 6,
					"border": [true, true, true, true]
				}, {}, {}, {}, {}, {}]
			]
		},
		"margin": [0, 10, 0, 0],
		"layout": {
			"defaultBorder": false
		}
	}],
	"styles": {
		"pipebook": {
			"fontSize": 16
		},
		"indexPage": {
			"fontSize": 30
		}
	}
}