def generate_questions(skills, missing_skills=None, project_evidence=None):
    questions = []

    if project_evidence:
        sample_proj = project_evidence[0][:90].strip()
        questions.append(
            f"Looking at your project/experience ('{sample_proj}'), what measurable technical trade-offs and architecture decisions did you own?"
        )

    templates = [
        "Walk through a real implementation where you applied {skill} and how you validated accuracy or reliability.",
        "How have you debugged performance, data quality, or scaling challenges when working with {skill}?",
        "Describe how {skill} integrated with the rest of your stack and what alternatives you considered.",
        "What testing or evaluation metrics do you rely on most when building with {skill}?",
    ]

    for idx, skill in enumerate((skills or [])[:3]):
        tpl = templates[idx % len(templates)]
        questions.append(tpl.format(skill=skill))

    if missing_skills:
        gap_list = ", ".join(missing_skills[:2])
        questions.append(
            f"The role requires {gap_list}, which could not be verified on your resume — what transferable foundations or learning steps have you completed in this area?"
        )

    return questions
