// Shared navigation keeps existing CSS hooks and native button semantics.
export default function WorkflowTabs({tabs, activeTab, onChange, label, staff=false, symbols={}}) {
  return <nav className={staff?"workflow-tabs staff-workflow-tabs":"workflow-tabs"} aria-label={label}>
    {tabs.map(tab=><button key={tab.id} type="button" className={activeTab===tab.id?"is-active":""}
      onClick={()=>onChange(tab.id)} aria-pressed={activeTab===tab.id} aria-label={tab.label} data-route-symbol={symbols[tab.id]||undefined}>{tab.label}</button>)}
  </nav>;
}
