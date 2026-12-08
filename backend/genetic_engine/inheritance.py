"""Mendelian inheritance risk calculation engine for GeneBridge AI.

Implements validated autosomal recessive inheritance calculations for the MVP
and defines structured placeholders for future inheritance models (autosomal
dominant and X-linked recessive) without applying incorrect formulas.
"""

from typing import Any, Dict, List, Optional, Tuple


EDUCATIONAL_DISCLAIMER = (
    "Educational decision-support prototype. Not a diagnostic system. "
    "All risk estimates require review by a qualified clinical geneticist or physician."
)

PER_PREGNANCY_STATEMENT = (
    "Probabilities apply independently to each pregnancy under the stated Mendelian "
    "single-gene inheritance model (past pregnancy outcomes do not alter the probability "
    "for subsequent pregnancies)."
)

FAMILY_HISTORY_NOTE = (
    "Family medical history alone does NOT establish or prove carrier status. "
    "Molecular or biochemical carrier testing of both biological parents is required "
    "before calculating hereditary transmission probabilities."
)

CONDITION_CATALOG: Dict[str, Dict[str, Any]] = {
    "beta_thalassemia": {
        "condition_key": "beta_thalassemia",
        "condition_name": "Beta-Thalassemia",
        "gene": "HBB",
        "inheritance_pattern": "Autosomal Recessive",
        "supported_in_mvp": True,
        "description": (
            "Inherited hemoglobinopathy caused by reduced or absent beta-globin chain "
            "synthesis due to pathogenic variants in the HBB gene."
        ),
        "screening_options": [
            "Complete Blood Count (CBC) with red cell indices (MCV, MCH) for both partners",
            "Hemoglobin electrophoresis / HPLC (HbA2 and HbF quantification)",
            "Targeted HBB molecular genetic sequencing / deletion analysis",
            "Pre-conception genetic counseling to review reproductive options",
        ],
    },
    "sickle_cell": {
        "condition_key": "sickle_cell",
        "condition_name": "Sickle Cell Disease",
        "gene": "HBB",
        "inheritance_pattern": "Autosomal Recessive",
        "supported_in_mvp": True,
        "description": (
            "Autosomal recessive hemoglobin disorder caused by homozygous or compound "
            "heterozygous pathogenic variants (HbS) in the HBB gene."
        ),
        "screening_options": [
            "Hemoglobin electrophoresis / HPLC or isoelectric focusing for both partners",
            "Complete Blood Count (CBC) and peripheral smear review",
            "Confirmatory HBB genotyping (HbS, HbC, beta-thalassemia variants)",
            "Pre-conception genetic counseling with a hematology/genetics specialist",
        ],
    },
    "cystic_fibrosis": {
        "condition_key": "cystic_fibrosis",
        "condition_name": "Cystic Fibrosis",
        "gene": "CFTR",
        "inheritance_pattern": "Autosomal Recessive",
        "supported_in_mvp": True,
        "description": (
            "Multisystem autosomal recessive disorder affecting epithelial chloride "
            "transport caused by biallelic pathogenic variants in the CFTR gene."
        ),
        "screening_options": [
            "CFTR carrier screening panel (pan-ethnic ACMG/ACOG-aligned panel or sequencing)",
            "Expanded CFTR gene sequencing if familial variant is uncommon or ancestry-specific",
            "Partner cascade testing when one partner is a confirmed carrier",
            "Pre-conception genetic counseling for residual risk interpretation",
        ],
    },
    "huntington_disease": {
        "condition_key": "huntington_disease",
        "condition_name": "Huntington Disease",
        "gene": "HTT",
        "inheritance_pattern": "Autosomal Dominant",
        "supported_in_mvp": False,
        "description": (
            "Autosomal dominant neurodegenerative trinucleotide (CAG) repeat disorder. "
            "Architecture placeholder for future MVP expansion."
        ),
        "screening_options": [
            "Specialist neurogenetics consultation and pre-test counseling",
            "HTT CAG repeat expansion molecular testing (when clinically indicated)",
        ],
    },
    "hemophilia_a": {
        "condition_key": "hemophilia_a",
        "condition_name": "Hemophilia A",
        "gene": "F8",
        "inheritance_pattern": "X-Linked Recessive",
        "supported_in_mvp": False,
        "description": (
            "X-linked recessive coagulation factor VIII deficiency. "
            "Architecture placeholder for future MVP expansion."
        ),
        "screening_options": [
            "Factor VIII clotting activity assay and F8 molecular genetic analysis",
            "Carrier testing for at-risk maternal female relatives",
        ],
    },
    "duchenne_md": {
        "condition_key": "duchenne_md",
        "condition_name": "Duchenne Muscular Dystrophy",
        "gene": "DMD",
        "inheritance_pattern": "X-Linked Recessive",
        "supported_in_mvp": False,
        "description": (
            "X-linked recessive dystrophinopathy affecting skeletal and cardiac muscle. "
            "Architecture placeholder for future MVP expansion."
        ),
        "screening_options": [
            "DMD deletion/duplication (MLPA) and sequencing analysis",
            "Serum creatine kinase (CK) and specialist genetic counseling",
        ],
    },
}

STATUS_NORMALIZATION = {
    "non_carrier": ("AA", "Not affected & not a carrier (AA)"),
    "aa_normal": ("AA", "Not affected & not a carrier (AA)"),
    "AA": ("AA", "Not affected & not a carrier (AA)"),
    "carrier": ("Aa", "Confirmed heterozygous carrier (Aa)"),
    "Aa": ("Aa", "Confirmed heterozygous carrier (Aa)"),
    "affected": ("aa", "Affected homozygous recessive (aa)"),
    "aa": ("aa", "Affected homozygous recessive (aa)"),
    "unknown": ("Unknown", "Unknown genetic status"),
}

DEFAULT_ASSUMPTIONS_AND_LIMITATIONS = [
    "Assumes single-gene Mendelian autosomal recessive transmission with complete penetrance.",
    "Does not account for de novo mutations, gonadal mosaicism, compound heterozygosity beyond biallelic modeling, or modifier genes.",
    "Assumes accurate biological parentage and analytically validated laboratory carrier/diagnostic testing.",
    "Residual carrier risk may remain if targeted panels rather than full gene sequencing were performed.",
    "Educational prototype only; clinical management must be guided by a qualified physician or certified genetic counselor.",
]


def _normalize_parent_status(raw_status: str) -> Tuple[str, str]:
    key = (raw_status or "unknown").strip()
    if key in STATUS_NORMALIZATION:
        return STATUS_NORMALIZATION[key]
    lowered = key.lower()
    if lowered in STATUS_NORMALIZATION:
        return STATUS_NORMALIZATION[lowered]
    return ("Unknown", "Unknown genetic status")


def _canonical_ar_genotype(a1: str, a2: str) -> str:
    """Sort alleles so 'a' + 'A' becomes 'Aa'."""
    alleles = sorted([a1, a2], key=lambda x: 0 if x == "A" else 1)
    return f"{alleles[0]}{alleles[1]}"


def _phenotype_for_ar_genotype(genotype: str) -> str:
    if genotype == "AA":
        return "Unaffected (Non-Carrier)"
    if genotype == "Aa":
        return "Unaffected Carrier"
    if genotype == "aa":
        return "Affected"
    return "Unknown"


def list_supported_conditions() -> List[Dict[str, Any]]:
    """Return all conditions in the catalog with MVP support indicators."""
    return list(CONDITION_CATALOG.values())


def calculate_genetic_risk(
    condition_key: str,
    mother_status: str,
    father_status: str,
) -> Dict[str, Any]:
    """Calculate genetic transmission probabilities using validated condition-specific rules.

    - Only calculates probabilities for implemented MVP autosomal recessive conditions.
    - Returns insufficient_information whenever either biological parent has Unknown status.
    - Never applies the autosomal recessive formula to Dominant or X-linked conditions.
    """
    if condition_key not in CONDITION_CATALOG:
        raise ValueError(f"Unknown condition key: {condition_key}")

    condition = CONDITION_CATALOG[condition_key]
    mother_genotype, mother_label = _normalize_parent_status(mother_status)
    father_genotype, father_label = _normalize_parent_status(father_status)

    # Guardrail 1: Do not apply AR formula to non-AR / future conditions
    if not condition["supported_in_mvp"]:
        return {
            "condition_key": condition["condition_key"],
            "condition_name": condition["condition_name"],
            "gene": condition["gene"],
            "inheritance_pattern": condition["inheritance_pattern"],
            "supported_in_mvp": False,
            "calculation_status": "unsupported_future_model",
            "mother_status_label": mother_label,
            "father_status_label": father_label,
            "mother_genotype": mother_genotype,
            "father_genotype": father_genotype,
            "affected_probability": None,
            "carrier_probability": None,
            "unaffected_non_carrier_probability": None,
            "genotype_breakdown": {},
            "punnett_square": [],
            "maternal_alleles": [],
            "paternal_alleles": [],
            "missing_information": [
                f"{condition['condition_name']} ({condition['inheritance_pattern']}) is registered in the "
                "architecture for future expansion and is not computed using the autosomal recessive engine."
            ],
            "per_pregnancy_statement": PER_PREGNANCY_STATEMENT,
            "family_history_note": FAMILY_HISTORY_NOTE,
            "assumptions_and_limitations": DEFAULT_ASSUMPTIONS_AND_LIMITATIONS
            + [
                f"Model separation enforced: {condition['inheritance_pattern']} calculation is intentionally "
                "disabled until its dedicated inheritance rules are implemented and validated."
            ],
            "screening_options": condition["screening_options"],
            "clinical_summary": (
                f"Calculation halted: {condition['condition_name']} follows {condition['inheritance_pattern']} "
                "inheritance, which is a planned future module outside the current MVP autosomal recessive engine."
            ),
            "disclaimer": EDUCATIONAL_DISCLAIMER,
        }

    # Guardrail 2: Unknown genetic status must produce insufficient-information result
    missing_info: List[str] = []
    if mother_genotype == "Unknown":
        missing_info.append(
            f"Confirmed maternal {condition['gene']} ({condition['condition_name']}) genetic/carrier test result is missing."
        )
    if father_genotype == "Unknown":
        missing_info.append(
            f"Confirmed paternal {condition['gene']} ({condition['condition_name']}) genetic/carrier test result is missing."
        )

    if missing_info:
        return {
            "condition_key": condition["condition_key"],
            "condition_name": condition["condition_name"],
            "gene": condition["gene"],
            "inheritance_pattern": condition["inheritance_pattern"],
            "supported_in_mvp": True,
            "calculation_status": "insufficient_information",
            "mother_status_label": mother_label,
            "father_status_label": father_label,
            "mother_genotype": mother_genotype,
            "father_genotype": father_genotype,
            "affected_probability": None,
            "carrier_probability": None,
            "unaffected_non_carrier_probability": None,
            "genotype_breakdown": {},
            "punnett_square": [],
            "maternal_alleles": [],
            "paternal_alleles": [],
            "missing_information": missing_info,
            "per_pregnancy_statement": PER_PREGNANCY_STATEMENT,
            "family_history_note": FAMILY_HISTORY_NOTE,
            "assumptions_and_limitations": DEFAULT_ASSUMPTIONS_AND_LIMITATIONS,
            "screening_options": condition["screening_options"],
            "clinical_summary": (
                f"Insufficient genetic information to calculate {condition['condition_name']} risk. "
                "Both biological parents require confirmed carrier or diagnostic status; "
                "family history alone cannot be used to infer carrier status."
            ),
            "disclaimer": EDUCATIONAL_DISCLAIMER,
        }

    # Autosomal Recessive Punnett Square Calculation (both parental genotypes known)
    maternal_alleles = [mother_genotype[0], mother_genotype[1]]
    paternal_alleles = [father_genotype[0], father_genotype[1]]

    punnett_square: List[List[Dict[str, Any]]] = []
    counts = {"AA": 0, "Aa": 0, "aa": 0}

    for m_allele in maternal_alleles:
        row: List[Dict[str, Any]] = []
        for p_allele in paternal_alleles:
            child_genotype = _canonical_ar_genotype(m_allele, p_allele)
            counts[child_genotype] += 1
            row.append(
                {
                    "genotype": child_genotype,
                    "phenotype": _phenotype_for_ar_genotype(child_genotype),
                    "probability_percent": 25.0,
                    "maternal_allele": m_allele,
                    "paternal_allele": p_allele,
                }
            )
        punnett_square.append(row)

    total_cells = 4.0
    aa_pct = round((counts["aa"] / total_cells) * 100, 1)
    carrier_pct = round((counts["Aa"] / total_cells) * 100, 1)
    unaffected_non_carrier_pct = round((counts["AA"] / total_cells) * 100, 1)

    genotype_breakdown = {
        "AA": unaffected_non_carrier_pct,
        "Aa": carrier_pct,
        "aa": aa_pct,
    }

    clinical_summary = (
        f"For {condition['condition_name']} ({condition['gene']}, Autosomal Recessive) with "
        f"maternal genotype {mother_genotype} and paternal genotype {father_genotype}, each pregnancy "
        f"has a {aa_pct:g}% probability of being affected (aa), a {carrier_pct:g}% probability of "
        f"being an unaffected carrier (Aa), and a {unaffected_non_carrier_pct:g}% probability of being "
        f"neither affected nor a carrier (AA)."
    )

    return {
        "condition_key": condition["condition_key"],
        "condition_name": condition["condition_name"],
        "gene": condition["gene"],
        "inheritance_pattern": condition["inheritance_pattern"],
        "supported_in_mvp": True,
        "calculation_status": "completed",
        "mother_status_label": mother_label,
        "father_status_label": father_label,
        "mother_genotype": mother_genotype,
        "father_genotype": father_genotype,
        "affected_probability": aa_pct,
        "carrier_probability": carrier_pct,
        "unaffected_non_carrier_probability": unaffected_non_carrier_pct,
        "genotype_breakdown": genotype_breakdown,
        "punnett_square": punnett_square,
        "maternal_alleles": maternal_alleles,
        "paternal_alleles": paternal_alleles,
        "missing_information": [],
        "per_pregnancy_statement": PER_PREGNANCY_STATEMENT,
        "family_history_note": FAMILY_HISTORY_NOTE,
        "assumptions_and_limitations": DEFAULT_ASSUMPTIONS_AND_LIMITATIONS,
        "screening_options": condition["screening_options"],
        "clinical_summary": clinical_summary,
        "disclaimer": EDUCATIONAL_DISCLAIMER,
    }
