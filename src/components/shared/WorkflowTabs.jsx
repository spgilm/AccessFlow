// Shared navigation keeps existing CSS hooks and native button semantics.
export default function WorkflowTabs({tabs, activeTab, onChange, label, staff=false}) {
  return <nav className={staff?"workflow-tabs staff-workflow-tabs":"workflow-tabs"} aria-label={label}>
    {tabs.map(tab=><button key={tab.id} type="button" className={activeTab===tab.id?"is-active":""}
      onClick={()=>onChange(tab.id)} aria-pressed={activeTab===tab.id}>{tab.label}</button>)}
  </nav>;
}
