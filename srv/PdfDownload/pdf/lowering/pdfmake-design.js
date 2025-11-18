// playground requires you to assign document definition to a variable called dd

var dd = {
    pageMargins: [25, 30, 25, 30],
    pageOrientation: "landscape",
    pageSize:'A2',
    info : {
        title:'AG&P',
        author: 'MM',
        subject: 'Activity Reports',
        keywords: 'ThinkGas'
    },
	content: [
	    
	  
	    {
	        style:"LoweringReport",
	        table:{
	           widths:"*",
	            body:[
	                [
	                    {
	                        image:"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/4RD0RXhpZgAATU0AKgAAAAgABAE7AAIAAAAOAAAISodpAAQAAAABAAAIWJydAAEAAAAcAAAQ0OocAAcAAAgMAAAAPgAAAAAc6gAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFNBTkpFRVYgS1VNQVIAAAWQAwACAAAAFAAAEKaQBAACAAAAFAAAELqSkQACAAAAAzUyAACSkgACAAAAAzUyAADqHAAHAAAIDAAACJoAAAAAHOoAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAyMDE5OjA3OjA4IDE4OjMzOjMxADIwMTk6MDc6MDggMTg6MzM6MzEAAABTAEEATgBKAEUARQBWACAASwBVAE0AQQBSAAAA/+ELIGh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8APD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4NCjx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iPjxyZGY6UkRGIHhtbG5zOnJkZj0iaHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyI+PHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9InV1aWQ6ZmFmNWJkZDUtYmEzZC0xMWRhLWFkMzEtZDMzZDc1MTgyZjFiIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iLz48cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0idXVpZDpmYWY1YmRkNS1iYTNkLTExZGEtYWQzMS1kMzNkNzUxODJmMWIiIHhtbG5zOnhtcD0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wLyI+PHhtcDpDcmVhdGVEYXRlPjIwMTktMDctMDhUMTg6MzM6MzEuNTIwPC94bXA6Q3JlYXRlRGF0ZT48L3JkZjpEZXNjcmlwdGlvbj48cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0idXVpZDpmYWY1YmRkNS1iYTNkLTExZGEtYWQzMS1kMzNkNzUxODJmMWIiIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyI+PGRjOmNyZWF0b3I+PHJkZjpTZXEgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj48cmRmOmxpPlNBTkpFRVYgS1VNQVI8L3JkZjpsaT48L3JkZjpTZXE+DQoJCQk8L2RjOmNyZWF0b3I+PC9yZGY6RGVzY3JpcHRpb24+PC9yZGY6UkRGPjwveDp4bXBtZXRhPg0KICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8P3hwYWNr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",
	                        alignment:'center',
	                        margin:[0,10,0,10],
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"LOWERING REPORT",
	                        fontSize:20,
	                        bold:true,
	                        colSpan:11,
	                        alignment:'center',
	                        margin:[0,40,0,0],
	                       
	                       	border:[true,true,true,true],
	                       	id:"Record1"
	                    },
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
						{},
						{},
						{},
						{},
						{},
	                    {
	                        text:" ",
	                        alignment:'center',
	                        margin:[0,10,0,10],
	                        border:[true,true,true,true]
	                    }
	                ],
	                [   
                        {
	                        text:"Project Name",
	                        bold:true,
	                        border:[true,true,false,false],
	                        colSpan:3
	                    },
	                    {},
	                    {},
	                    {
	                        text:": ",
	                        colSpan:10,
	                        border:[false,false,true,false]
	                    },
	                    {},
	                    {},
	                    {},
	                    
	                    {},
	                       
	
	                    {
	                      
	                    },
	                    {},
	                    {},
	                    {},
	                  
                        
                        
	                ],
	                [   
                        {
	                        text:"Client",
	                        bold:true,
	                        border:[true,false,false,false],
	                        colSpan:3
	                    },
	                    {},
	                    {},
	                    {
	                        text:": ",
	                        colSpan:10,
	                        border:[false,false,true,false]
	                    },
	                    {},
	                    {},
	                    {},
	                    
	                    {},
	                       
	
	                    {
	                      
	                    },
	                    {},
	                    {},
	                    {},
	                  
                        
                        
	                ],
                    
	                [   
                        {
	                        text:"Execution Partner:",
	                        bold:true,
	                        border:[true,false,false,false],
	                        colSpan:3
	                    },
	                    {},
	                    {},
	                    {
	                        text:": ",
	                        colSpan:4,
	                        border:[false,false,false,false]
	                    },
	                    {},
	                    {},
	                    {},
	                   
	                    
	                    {
	                        text:"Doc. No.:",
	                        bold:true,
	                        border:[false,false,false,false],
	                    },
	                    {
	                        text:": ",
	                        border:[false,false,true,false],
	                        colSpan:5
	                    },
	                    {},
	                    {},
	                    {},
	                    {}
                        
                        
	                ],
	                [   
                        {
	                        text:"Contractor",
	                        bold:true,
	                        border:[true,false,false,false],
	                        colSpan:3
	                    },
	                    {},
	                    {},
	                    {
	                        text:": ",
	                        colSpan:4,
	                        border:[false,false,false,false]
	                    },
	                    {},
	                    {},
	                    {},
	                   
	                    
	                    {
	                        text:"Date",
	                        bold:true,
	                        border:[false,false,false,false],
	                    },
	                    {
	                        text:": ",
	                        border:[false,false,true,false],
	                        colSpan:5
	                    },
	                    {},
	                    {},
	                    {},
	                    {}
                        
                        
	                ],
	                [   
                        {
	                        text:"Pipe size & Thickness :",
	                        bold:true,
	                        border:[true,false,false,false],
	                        colSpan:3
	                    },
	                    {},
	                    {},
	                    {
	                        text:": ",
	                        colSpan:4,
	                        border:[false,false,false,false]
	                    },
	                    {},
	                    {},
	                    {},
	                   
	                    
	                    {
	                        text:"Report No.",
	                        bold:true,
	                        border:[false,false,false,false],
	                    },
	                    {
	                        text:": ",
	                        border:[false,false,true,false],
	                        colSpan:5
	                    },
	                    {},
	                    {},
	                    {},
	                    {}
                        
                        
	                ],
	                [   
                        {
	                        text:"Material Grade :",
	                        bold:true,
	                        border:[true,false,false,true],
	                        colSpan:3
	                    },
	                    {},
	                    {},
	                    {
	                        text:": ",
	                        colSpan:4,
	                        border:[false,false,false,true]
	                    },
	                    {},
	                    {},
	                    {},
	                   
	                    
	                    {
	                        text:"Weather",
	                        bold:true,
	                        border:[false,false,false,true],
	                    },
	                    {
	                        text:": ",
	                        border:[false,false,true,true],
	                        colSpan:5
	                    },
	                    {},
	                    {},
	                    {},
	                    {}
                        
                        
	                ],
	                [   
                         {
	                        text:"Sr. No.",
	                        alignment:"center",
	                        border:[true,true,true,true],
	                        rowSpan:2
	                    },
	                    {
	                        text:"Chainage (m)",
	                        colSpan:2,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {},
	                     {
	                        text:"Joint No.",
	                        colSpan:2,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {},
	                     {
	                        text:"Section Length        (m)",
	                        alignment:"center",
	                        border:[true,true,true,true],
	                        rowSpan:2
	                    },
	                    
	                     {
	                        text:"Bottom Trench surface",
	                        alignment:"center",
	                        border:[true,true,true,true],
	                        rowSpan:2
	                    },
	                   
	                    
	                     {
	                        text:"Padding",
	                        alignment:"center",
	                        border:[true,true,true,true],
	                         rowSpan:2
	                    },
	                    {
	                        text:"Cover",
	                        alignment:"center",
	                        border:[true,true,true,true],
	                         rowSpan:2
	                    },
	                     {
	                        text:"Utility",
	                        alignment:"center",
	                        border:[true,true,true,true],
	                         rowSpan:2
	                    },
	                    {
	                        text:"Distance from other utiltities (mm)",
	                        alignment:"center",
	                        border:[true,true,true,true],
	                         rowSpan:2
	                    },
	                     {
	                        text:"Holiday Test Check",
	                        alignment:"center",
	                        border:[true,true,true,true],
	                         rowSpan:2
	                    },
	                     {
	                        text:"Remarks",
	                        alignment:"center",
	                        border:[true,true,true,true],
	                         rowSpan:2
	                    }
                        
                        
	                ],
	                [ 
	                  {},
	                  {
	                        text:"From",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                   },
	                   
	                   {
	                        text:"To",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                   },
	                    {
	                        text:"From",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   
	                    {
	                        text:"To",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    {},
	                    
	                   
	                ],
	                [   
                         {
	                        text:"1",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                      {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
                        
                        
	                ],
	                [   
                         {
	                        text:"1",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                      {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
                        
                        
	                ],
	                [   
                         {
	                        text:"2",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                      {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
                        
                        
	                ],
	                [   
                         {
	                        text:"3",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                      {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
                        
                        
	                ],
	                [   
                         {
	                        text:"4",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                      {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
                        
                        
	                ],
	                [   
                         {
	                        text:"5",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                      {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                   
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                    {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    }
                        
	                ],
	                [
	                     {
	                        text:"TOTAL ",
	                        colSpan:13,
	                        alignment:"left",
	                        border:[true,true,true,true]
	                     },{},{},{},{},{},{},{},{},{},{},{},{}
	                     
	                ],
	                [
	                     {
	                        text:" ",
	                        colSpan:13,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },{},{},{},{},{},{},{},{},{},{},{},{}
	                ],
	                [
	                     {
	                        text:"Progress ",
	                        colSpan:3,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },{},{},
	                     {
	                        text:"Today ",
	                        colSpan:3,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },{},{},
	                      {
	                        text:"Previous ",
	                        colSpan:3,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },{},{},
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                      {
	                        text:"Cumulative",
	                        alignment:"center",
	                        colSpan:2,
	                        border:[true,true,true,true]
	                    },{}
	                ],
	                [
	                     {
	                        text:"No of Section  ",
	                        colSpan:3,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },{},{},
	                     {
	                        text:" ",
	                        colSpan:3,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },{}, {},
	                      {
	                        text:" ",
	                        colSpan:3,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },{}, {},
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                      {
	                        text:"",
	                        alignment:"center",
	                        colSpan:2,
	                        border:[true,true,true,true]
	                    },{}
	                ],
	                [
	                     {
	                        text:"Length (m)  ",
	                        colSpan:3,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },{},{},
	                     {
	                        text:" ",
	                        colSpan:3,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },{}, {},
	                      {
	                        text:" ",
	                        colSpan:3,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },{}, {},
	                    
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                     {
	                        text:"",
	                        alignment:"center",
	                        border:[true,true,true,true]
	                    },
	                      {
	                        text:"",
	                        alignment:"center",
	                        colSpan:2,
	                        border:[true,true,true,true]
	                    },{}
	                ],
	                [
	                     {
	                        text:"Field Problem (if any) ",
	                        colSpan:13,
	                        alignment:"left",
	                        border:[true,true,true,true]
	                     },{},{},{},{},{},{},{},{},{},{},{},{}
	                    

	                ],
	                [
	                     {
	                        text:"Remarks :",
	                        colSpan:13,
	                        alignment:"left",
	                        border:[true,true,true,true]
	                     },{},{},{},{},{},{},{},{},{},{},{},{}
	                    

	                ],
	                [
	                     {
	                        text:"Note :",
	                        colSpan:13,
	                        alignment:"left",
	                        border:[true,true,true,false]
	                     },{},{},{},{},{},{},{},{},{},{},{},{}
	                    

	                ],
	                
	                 [
	                     {
	                        text:" 1.Mention Refrence data for As built drawing on back side of the report",
	                        colSpan:13,
	                        alignment:"left",
	                        border:[true,false,true,false]
	                     },{},{},{},{},{},{},{},{},{},{},{},{}
	                    

	                ],
	                 [
	                     {
	                        text:" 2. When laid parallel to any existing underground cable, drain or other utilities, the pipeline or main shall be laid with a clear distance of at least 300 mm from existing utility.",
	                        colSpan:13,
	                        alignment:"left",
	                        border:[true,false,true,false]
	                     },{},{},{},{},{},{},{},{},{},{},{},{}
	                    

	                ],
	                  [
	                     {
	                        text:" 3. When a buried steel pipeline or main has to cross any existing underground pipeline, cable, drain or other services, the pipeline shall be laid at least 300 mm below from such services.",
	                        colSpan:13,
	                        alignment:"left",
	                        border:[true,false,true,false]
	                     },{},{},{},{},{},{},{},{},{},{},{},{}
	                    

	                ],
	                 [
	                     {
	                        text:" 4. While laying more than one new hydrocarbon pipelines or mains in the same trench, clear separation of minimum 500 mm shall be maintained between adjacent pipelines.",
	                        colSpan:13,
	                        alignment:"left",
	                        border:[true,false,true,false]
	                     },{},{},{},{},{},{},{},{},{},{},{},{}
	                    

	                ],
	                  [  {
	                        text:"5. Minimum 03 meter separation to be maintained between the steel pipe line and footing of transmission tower ( Note the actual distance in the remarks column)",
	                        colSpan:13,
	                        alignment:"left",
	                        border:[true,false,true,true]
	                     },{},{},{},{},{},{},{},{},{},{},{},{}
	                    

	                ],
	               [
	                   {
	                       text:"",
	                       border:[true,true,true,true]
	                   },
	                     {
	                        text:"ACPL",
	                        colSpan:6,
	                        bold:true,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },
	                     {},
	                     {},
	                     {}, 
	                     {},
	                     {},
	                    
	                     {
	                        text:"VCS / TGLPL",
	                        colSpan:6,
	                        bold:true,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },
	                     {},
	                     {},
	                     {}, 
	                     {},
	                     {}
	                ],
	                [
	                   {
	                       text:"Sign",
	                       alignment:"center",
	                       border:[true,true,true,true]
	                   },
	                     {
	                        text:" ",
	                        colSpan:6,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },
	                     {},
	                     {},
	                     {}, 
	                     {},
	                     {},
	                    
	                     {
	                        text:" ",
	                        colSpan:6,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },
	                     {},
	                     {},
	                     {}, 
	                     {},
	                     {}
	                ],
	                [
	                   {
	                       text:"Name",
	                       alignment:"center",
	                       border:[true,true,true,true]
	                   },
	                     {
	                        text:" ",
	                        colSpan:6,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },
	                     {},
	                     {},
	                     {}, 
	                     {},
	                     {},
	                    
	                     {
	                        text:" ",
	                        colSpan:6,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },
	                     {},
	                     {},
	                     {}, 
	                     {},
	                     {}
	                ],
	                [
	                   {
	                       text:"Date",
	                       alignment:"center",
	                       border:[true,true,true,true]
	                   },
	                     {
	                        text:" ",
	                        colSpan:6,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },
	                     {},
	                     {},
	                     {}, 
	                     {},
	                     {},
	                    
	                     {
	                        text:" ",
	                        colSpan:6,
	                        alignment:"center",
	                        border:[true,true,true,true]
	                     },
	                     {},
	                     {},
	                     {}, 
	                     {},
	                     {}
	                ]
	               
	            ]
	        },
	        margin:[0,10,0,0],
	        layout:{
	            defaultBorder:false
	        }
	    }
	],
	styles: {
	    LoweringReport:{
	        fontSize:18
	    },
	    indexPage:{
	        fontSize:20
	    }
	},
	
};