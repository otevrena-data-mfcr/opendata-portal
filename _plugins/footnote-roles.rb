# Kramdown marks footnotes with the DPUB-ARIA roles doc-endnote (deprecated) on the notes and
# doc-noteref on the <sup> around the reference (not allowed there). Remove both, so the notes are
# a plain list and the references plain links (axe: aria-deprecated-role, aria-allowed-role).
Jekyll::Hooks.register [:pages, :documents], :post_render do |item|
  next unless item.output_ext == ".html" && item.output.include?('role="doc-')

  item.output = item.output
    .gsub(/(<li id="fn:[^"]*") role="doc-endnote"/, '\1')
    .gsub(/(<sup id="fnref:[^"]*") role="doc-noteref"/, '\1')
end
