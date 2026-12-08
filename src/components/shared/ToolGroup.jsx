// Native disclosure semantics; workspace-specific classes preserve styling.
export default function ToolGroup({title,description,defaultOpen=false,children,staff=false}) {
  const className=staff?"staff-tool-group":"student-tool-group";
  return <details className={className} open={defaultOpen}>
    <summary><span><strong>{title}</strong>{description?<small>{description}</small>:null}</span></summary>
    <div className={className+"-body"}>{children}</div>
  </details>;
}
