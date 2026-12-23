export const DEMO_USER={id:'demo-user',email:'demo@syncboard.app',name:'Demo User',image:null};
const now=new Date().toISOString();
let seq=100;
export const demoBoard:any={id:'demo-board',title:'SyncBoard Demo',description:'Real-time collaborative board demo',createdById:'demo-user',createdAt:now,updatedAt:now,createdBy:DEMO_USER,members:[{userId:'demo-user',boardId:'demo-board',role:'OWNER',joinedAt:now,user:DEMO_USER}],columns:[
{id:'col-todo',title:'To Do',order:0,boardId:'demo-board',tasks:[{id:'task-1',title:'Design landing page',description:'Hero + features',priority:'HIGH',order:0,columnId:'col-todo',assigneeId:'demo-user',assignee:DEMO_USER,labels:['design'],dueDate:null,createdAt:now,updatedAt:now},{id:'task-2',title:'Write API docs',description:null,priority:'MEDIUM',order:1,columnId:'col-todo',assigneeId:null,assignee:null,labels:[],dueDate:null,createdAt:now,updatedAt:now}]},
{id:'col-progress',title:'In Progress',order:1,boardId:'demo-board',tasks:[{id:'task-3',title:'Real-time sync with Socket.io',description:'Live cursors and updates',priority:'URGENT',order:0,columnId:'col-progress',assigneeId:'demo-user',assignee:DEMO_USER,labels:['realtime'],dueDate:null,createdAt:now,updatedAt:now}]},
{id:'col-done',title:'Done',order:2,boardId:'demo-board',tasks:[{id:'task-4',title:'Project setup',description:null,priority:'LOW',order:0,columnId:'col-done',assigneeId:'demo-user',assignee:DEMO_USER,labels:[],dueDate:null,createdAt:now,updatedAt:now}]}]};
export let demoMessages:any[]=[{id:'msg-1',content:'Welcome to SyncBoard Demo! Drag tasks, add cards, chat here.',boardId:'demo-board',userId:'demo-user',createdAt:now,user:DEMO_USER}];
export const isDemo=(id?:string|null)=>id==='demo-user'||id==='demo-board';
export const nextId=(p:string)=>`${p}-${++seq}`;
