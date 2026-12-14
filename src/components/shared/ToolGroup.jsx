// Native disclosure semantics; workspace-specific classes preserve styling.
import MemberIllustration from "../student/MemberIllustration.jsx";
export default function ToolGroup({title,description,defaultOpen=false,children,staff=false,illustration=null}) {
  const className=staff?"staff-tool-group":"student-tool-group";
  return <details className={className} open={defaultOpen}>
    <summary>{illustration?<MemberIllustration name={illustration}/>:null}<span><strong>{title}</strong>{description?<small>{description}</small>:null}</span></summary>
    <div className={className+"-body"}>{children}</div>
  </details>;
}
