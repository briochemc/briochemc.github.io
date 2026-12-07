# Exports data/articles.bib (auto-generated from Zotero) to data/articles.yaml, in the same
# shape as data/bibliography.yaml, so that a site generator that cannot read BibTeX (the
# Astro port in astro/) can list the papers. Run manually, like timeline_items.jl, when the
# .bib changes, and commit the result:
#
#     julia --project=. articles_export.jl
#
# It reuses bib.jl as it is: that file parses the .bib with Bibliography.jl, rewrites the
# author names to the consistent set in NAMES, and records which papers have a PDF under
# pdfs/. Nothing here is Franklin-specific; bib.jl only needs Franklin when a page calls
# one of its hfun_* functions.

include("bib.jl")   # defines `bibliography`: key => Dict of fields

using YAML
using OrderedCollections: OrderedDict

# Newest first, then by key, so the file is stable from one run to the next and diffs
# stay readable. Fields are written in alphabetical order for the same reason.
datekey(e) = (parse(Int, get(e, "year", "0")), get(e, "month", ""))
ordered = sort(collect(bibliography), by = kv -> (-datekey(kv[2])[1], kv[1]))

out = OrderedDict{String,Any}()
for (key, entry) in ordered
    fields = OrderedDict{String,Any}()
    for f in sort(collect(keys(entry)))
        v = entry[f]
        fields[string(f)] = v isa AbstractVector ? string.(v) : string(v)
    end
    out[string(key)] = fields
end

open("data/articles.yaml", "w") do io
    println(io, "# Generated from data/articles.bib by articles_export.jl. Do not edit by hand.")
    YAML.write(io, out)
end
println("Wrote $(length(out)) entries to data/articles.yaml")
