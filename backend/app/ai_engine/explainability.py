def generate_explanation(
    score,
    matched_skills,
    missing_skills,
    demonstrated_skills=None,
    mentioned_skills=None,
    experience_comparison="",
    education_comparison="",
    confidence_level="Moderate",
):
    matched_str = ", ".join(matched_skills) if matched_skills else "none"
    missing_str = ", ".join(missing_skills) if missing_skills else "none"

    if score >= 75:
        tier = "Strong Match"
    elif score >= 50:
        tier = "Moderate Match"
    else:
        tier = "Low Match"

    parts = [f"{tier} ({score}% overall match, {confidence_level} evidence confidence)."]

    if demonstrated_skills:
        parts.append(
            f"Explicitly demonstrated in experience/projects: {', '.join(demonstrated_skills[:8])}."
        )
    elif matched_skills:
        parts.append(f"Matched required skills: {matched_str}.")

    if mentioned_skills:
        parts.append(
            f"Listed in summary/skills section without project proof: {', '.join(mentioned_skills[:6])}."
        )

    if missing_skills:
        parts.append(f"Missing or unverified required skills: {missing_str}.")
    elif matched_skills:
        parts.append("All core required skills were verified in the resume.")

    if experience_comparison:
        parts.append(experience_comparison)
    if education_comparison:
        parts.append(education_comparison)

    return " ".join(parts)
