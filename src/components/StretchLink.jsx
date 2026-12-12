import { Link } from "react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import { ExternalLinkIcon } from "@hugeicons/core-free-icons";

export default function StretchLink({ name, link, external, blurb}) {
  return (
    <div className="stretched-link">
      <dt><h3>{external ? <a href={link} target="_blank" rel="noopen noreferrer">{name}<HugeiconsIcon icon={ExternalLinkIcon} size="1.25em" /></a> : <Link to={link}>{name}</Link>}</h3></dt>
      <dd>{blurb}</dd>
    </div>
  )
}