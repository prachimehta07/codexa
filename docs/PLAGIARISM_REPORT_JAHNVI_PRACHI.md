Plagiarism Report — Codexa Technical Paper

Authors: Jahnvi Cchaudhari, Prachi Mehta

Scope
This report summarizes a localized similarity check performed against the files present in the current workspace (d:\code_analysis_plateform). It is NOT a web-wide plagiarism scan. For a comprehensive external check, use Turnitin, Grammarly, Copyscape, or an institutional plagiarism service.

Method
- Selected a representative, distinctive sentence from the paper:
  "novel hybrid evaluation pipeline combining automated sandbox execution, AI-driven complexity estimation, and human-in-the-loop feedback"
- Performed a workspace search for exact matches of the sentence and common distinctive phrases from the paper.

Findings
- Local workspace search: No matches found for the sampled distinctive sentence or similar unique phrases.
- Based on this limited, local check, observed overlap: 0% for sampled phrases within repository files.

Interpretation and limitations
- A negative result in this local check means the checked phrases do not appear verbatim in this repository. It does NOT guarantee absence of similarity with external sources (web, academic papers, or other repositories).
- This report uses exact-match searches only and therefore will not detect paraphrased or close-text matches.

Recommendation (for low/lowest plagiarism assurance)
1. Run the paper through a reputable external plagiarism checker (Turnitin, Grammarly, Unicheck). These services compare against broad web and academic databases.
2. Use multiple distinct sentences (abstract, a paragraph from the introduction, and a paragraph from conclusions) to get better coverage.
3. If a higher-than-expected similarity score appears, review flagged passages and either add citations or rephrase to ensure originality.

Quick commands to validate locally
- To search for a longer phrase locally (Windows PowerShell):

```powershell
Select-String -Path . -Pattern "novel hybrid evaluation pipeline combining automated sandbox execution, AI-driven complexity estimation, and human-in-the-loop feedback" -SimpleMatch -Path d:\code_analysis_plateform\**\*
```

Conclusion
This localized check reports no verbatim overlaps for sampled distinctive phrases in the current workspace. For formal plagiarism certification or institution submission, run a full external scan and address any flagged content per the provider's report.
