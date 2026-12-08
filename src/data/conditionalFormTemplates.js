// Fictional examples, not clinical protocols or employer-specific forms.
export const conditionalFormTemplates=[
  {id:"meal-observation",version:1,title:"Meal and intake observation",questions:[
    {id:"meal",label:"Meal",type:"choice",required:true,options:[{value:"breakfast",label:"Breakfast"},{value:"lunch",label:"Lunch"},{value:"dinner",label:"Dinner"},{value:"snack",label:"Snack"}]},
    {id:"participated",label:"Did the member participate?",type:"choice",required:true,options:[
      {value:"yes",label:"Yes",questions:[
        {id:"consumption",label:"Meal consumed (%)",type:"number",required:true,min:0,max:100},
        {id:"assistance",label:"Assistance provided",type:"choice",required:true,options:[
          {value:"independent",label:"Independent"},
          {value:"verbal",label:"Verbal prompting",questions:[{id:"verbal-count",label:"Number of prompts",type:"count",required:true}]},
          {value:"other",label:"Other support",questions:[{id:"support-detail",label:"Describe support",type:"text",required:true}]}
        ]},
        {id:"fluid",label:"Fluid consumed (optional)",type:"quantity",units:["mL","us_fl_oz"]}
      ]},
      {value:"no",label:"No",questions:[{id:"reason",label:"Reason or observed context",type:"text",required:true}]}
    ]},
    {id:"notes",label:"Additional observations",type:"text"}
  ]},
  {id:"behavior-observation",version:1,title:"Behavior observation",questions:[
    {id:"observed",label:"Observation status",type:"choice",required:true,options:[
      {value:"occurred",label:"Occurred",questions:[
        {id:"behavior",label:"Observed behavior",type:"text",required:true},
        {id:"frequency",label:"Occurrences",type:"count",required:true,min:1},
        {id:"duration",label:"Total observed duration (seconds)",type:"duration"},
        {id:"antecedent",label:"Observed preceding context",type:"text"},
        {id:"response",label:"Staff response",type:"text"}
      ]},
      {value:"none",label:"Did not occur during observation"},
      {value:"unknown",label:"Not observed / unknown",questions:[{id:"unknown-context",label:"Context",type:"text",required:true}]}
    ]}
  ]},
  {id:"bowel-observation",version:1,title:"Bowel movement observation",questions:[
    {id:"status",label:"Observation status",type:"choice",required:true,options:[
      {value:"observed",label:"Occurred",questions:[{id:"consistency",label:"Observed consistency",type:"choice",required:true,options:[
        {value:"hard",label:"Hard"},{value:"formed",label:"Formed"},{value:"loose",label:"Loose"},{value:"unknown",label:"Unknown"}
      ]},{id:"notes",label:"Additional observations",type:"text"}]},
      {value:"none",label:"Did not occur during observation"},
      {value:"unknown",label:"Not observed / unknown"}
    ]}
  ]}
];
