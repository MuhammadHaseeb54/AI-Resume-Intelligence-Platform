import datetime
import re
from typing import Dict, List, Optional, Tuple


KNOWN_SKILLS = [
    "python", "fastapi", "django", "flask", "sql",
    "machine learning", "nlp", "docker", "kubernetes",
    "react", "postgresql", "redis", "typescript", "javascript",
    "next.js", "tailwind", "node.js", "express", "java",
    "c++", "c#", "go", "rust", "aws", "azure", "gcp",
    "git", "ci/cd", "graphql", "rest api", "mongodb",
    "mysql", "sqlite", "linux", "tensorflow", "pytorch",
    "scikit-learn", "pandas", "numpy", "matplotlib", "seaborn",
    "html", "css", "figma", "agile", "scrum", "system design",
    "microservices", "data analysis", "deep learning", "llm",
    "rag", "hugging face", "faiss", "prompt engineering",
    "feature engineering", "computer vision", "linear regression",
    "logistic regression", "decision trees", "random forest",
    "tf-idf", "vue", "angular", "spring boot", "spark",
    "kafka", "terraform", "nestjs", "prisma", "jwt",
]

SKILL_ALIASES = {
    "reactjs": "react",
    "react.js": "react",
    "nextjs": "next.js",
    "next": "next.js",
    "nodejs": "node.js",
    "node": "node.js",
    "postgres": "postgresql",
    "psql": "postgresql",
    "postgresql database": "postgresql",
    "ts": "typescript",
    "js": "javascript",
    "tailwindcss": "tailwind",
    "tailwind css": "tailwind",
    "ml": "machine learning",
    "k8s": "kubernetes",
    "rest": "rest api",
    "restful": "rest api",
    "restful api": "rest api",
    "restful apis": "rest api",
    "rest apis": "rest api",
    "cicd": "ci/cd",
    "github actions": "ci/cd",
    "python3": "python",
    "amazon web services": "aws",
    "google cloud": "gcp",
    "google cloud platform": "gcp",
    "natural language processing": "nlp",
    "vuejs": "vue",
    "vue.js": "vue",
    "angularjs": "angular",
    "springboot": "spring boot",
    "golang": "go",
    "genai": "llm",
    "generative ai": "llm",
    "llms": "llm",
    "large language models": "llm",
    "sklearn": "scikit-learn",
    "scikit learn": "scikit-learn",
    "huggingface": "hugging face",
    "transformers": "hugging face",
    "retrieval augmented generation": "rag",
    "tfidf": "tf-idf",
    "exploratory data analysis": "data analysis",
    "eda": "data analysis",
    "cv": "computer vision",
    "svm": "machine learning",
}

IMPLIED_SKILLS = {
    "postgresql": {"sql"},
    "mysql": {"sql"},
    "sqlite": {"sql"},
    "fastapi": {"python", "rest api"},
    "django": {"python"},
    "flask": {"python"},
    "next.js": {"react", "javascript"},
    "express": {"node.js", "javascript"},
    "nestjs": {"node.js", "typescript"},
    "pytorch": {"python", "deep learning"},
    "tensorflow": {"python", "deep learning"},
    "scikit-learn": {"python", "machine learning"},
    "pandas": {"python", "data analysis"},
    "numpy": {"python"},
    "rag": {"llm"},
    "hugging face": {"nlp"},
}

WORD_NUMBERS = {
    "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
    "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10,
}

MONTH_MAP = {
    "jan": 1, "january": 1, "feb": 2, "february": 2, "mar": 3, "march": 3,
    "apr": 4, "april": 4, "may": 5, "jun": 6, "june": 6,
    "jul": 7, "july": 7, "aug": 8, "august": 8, "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10, "nov": 11, "november": 11, "dec": 12, "december": 12,
}

NEGATION_PATTERNS = [
    r"(?:no|zero|without|lack(?:ing)?|missing|never used)\s+(?:prior\s+)?(?:experience\s+(?:with|in)\s+)?",
]

SECTION_PATTERNS = {
    "summary": r"^(?:#{1,3}\s*)?(?:professional\s+summary|summary|profile|objective|about\s+me)\s*:?$",
    "skills": r"^(?:#{1,3}\s*)?(?:technical\s+skills|core\s+skills|skills|technologies|tech\s+stack)\s*:?$",
    "experience": r"^(?:#{1,3}\s*)?(?:work\s+experience|professional\s+experience|employment\s+history|experience)\s*:?$",
    "internships": r"^(?:#{1,3}\s*)?(?:internship\s+experience|internships)\s*:?$",
    "projects": r"^(?:#{1,3}\s*)?(?:academic\s+projects|personal\s+projects|key\s+projects|projects)\s*:?$",
    "education": r"^(?:#{1,3}\s*)?(?:education|academic\s+background|qualifications)\s*:?$",
    "certifications": r"^(?:#{1,3}\s*)?(?:certifications|certificates|licenses|courses)\s*:?$",
    "achievements": r"^(?:#{1,3}\s*)?(?:achievements|awards|honors|activities)\s*:?$",
}


def normalize_skill(skill: str) -> str:
    s = re.sub(r"\s+", " ", (skill or "").strip().lower())
    return SKILL_ALIASES.get(s, s)


def _token_in_text(token: str, text_lower: str) -> bool:
    s = token.strip().lower()
    if not s:
        return False
    # Handle short tokens and special characters safely without false positives
    if s in ("c++", "c#"):
        return bool(re.search(r"(?<![a-z0-9])" + re.escape(s) + r"(?![a-z0-9])", text_lower))
    pattern = r"(?<![a-z0-9])" + re.escape(s) + r"(?![a-z0-9])"
    return bool(re.search(pattern, text_lower))


def _is_negated_occurrence(skill_variants: List[str], text_lower: str) -> bool:
    for sentence in re.split(r"[.\n;]+", text_lower):
        if any(_token_in_text(v, sentence) for v in skill_variants):
            if any(re.search(pat + r"[^.\n;]*" + re.escape(v), sentence) for pat in NEGATION_PATTERNS for v in skill_variants if _token_in_text(v, sentence)):
                continue
            return False
    return True


def skill_in_text(skill: str, text_lower: str) -> bool:
    canonical = normalize_skill(skill)
    if not canonical or not text_lower:
        return False

    variants = [canonical] + [a for a, t in SKILL_ALIASES.items() if t == canonical]
    matched_variants = [v for v in variants if _token_in_text(v, text_lower)]
    if not matched_variants:
        return False

    # Reject if every mention in text is negated
    if _is_negated_occurrence(matched_variants, text_lower):
        return False
    return True


def extract_skills(text: str) -> List[str]:
    if not text:
        return []
    text_lower = text.lower()
    found: List[str] = []
    seen = set()

    for skill in KNOWN_SKILLS:
        canonical = normalize_skill(skill)
        if canonical not in seen and skill_in_text(canonical, text_lower):
            seen.add(canonical)
            found.append(canonical)

    for alias, target in SKILL_ALIASES.items():
        if target not in seen and skill_in_text(target, text_lower):
            seen.add(target)
            found.append(target)

    return found


def parse_skill_input(raw_skills) -> List[str]:
    """Parse comma-separated, pipe-separated, OR space-separated skill strings cleanly."""
    if not raw_skills:
        return []

    if isinstance(raw_skills, list):
        raw_items = [str(item) for item in raw_skills if str(item).strip()]
    else:
        raw_items = [part.strip() for part in re.split(r"[,;\n|]+", str(raw_skills)) if part.strip()]

    result: List[str] = []
    seen = set()

    def _add(sk: str):
        norm = normalize_skill(sk)
        if norm and norm not in seen:
            seen.add(norm)
            result.append(norm)

    for chunk in raw_items:
        chunk_norm = normalize_skill(chunk)
        # Direct match against known skill or alias
        if chunk_norm in KNOWN_SKILLS or chunk.strip().lower() in SKILL_ALIASES:
            _add(chunk_norm)
            continue

        # Multi-token chunk (like space-separated "Python Machine Learning Scikit-learn Pandas")
        if " " in chunk.strip():
            extracted = extract_skills(chunk)
            if extracted:
                for sk in extracted:
                    _add(sk)
                continue

        _add(chunk)

    return result


def expand_with_implied_skills(skills_set: set) -> set:
    expanded = set(skills_set)
    for sk in list(skills_set):
        if sk in IMPLIED_SKILLS:
            expanded.update(IMPLIED_SKILLS[sk])
    return expanded


def split_resume_sections(text: str) -> Dict[str, str]:
    sections: Dict[str, List[str]] = {
        "header": [],
        "summary": [],
        "skills": [],
        "experience": [],
        "internships": [],
        "projects": [],
        "education": [],
        "certifications": [],
        "achievements": [],
        "other": [],
    }
    current = "header"
    for line in (text or "").splitlines():
        stripped = line.strip()
        clean_heading = re.sub(r"[*_`]+", "", stripped).strip()
        matched_section = None
        if clean_heading and len(clean_heading) <= 60:
            for sec_name, pat in SECTION_PATTERNS.items():
                if re.match(pat, clean_heading, re.IGNORECASE):
                    matched_section = sec_name
                    break
        if matched_section:
            current = matched_section
            continue
        sections[current].append(line)

    return {k: "\n".join(v).strip() for k, v in sections.items()}


def _parse_month_year_token(token: str, is_end: bool = False) -> Optional[int]:
    t = (token or "").strip().lower()
    if t in ("present", "current", "now", "ongoing"):
        now = datetime.datetime.now()
        return now.year * 12 + now.month
    m = re.match(r"^(?:([a-z]+)\s+)?(19\d{2}|20\d{2})$", t)
    if not m:
        return None
    month_word, year_s = m.groups()
    year = int(year_s)
    if month_word:
        month = MONTH_MAP.get(month_word[:3], 1 if not is_end else 12)
    else:
        month = 1 if not is_end else 12
    return year * 12 + month


def _merge_month_intervals(intervals: List[Tuple[int, int]]) -> int:
    if not intervals:
        return 0
    sorted_iv = sorted(intervals, key=lambda x: x[0])
    merged = [sorted_iv[0]]
    for start, end in sorted_iv[1:]:
        prev_s, prev_e = merged[-1]
        if start <= prev_e:
            merged[-1] = (prev_s, max(prev_e, end))
        else:
            merged.append((start, end))
    return sum(max(1, e - s) for s, e in merged)


def _extract_intervals_from_block(block_text: str) -> Tuple[List[Tuple[int, int]], List[Tuple[int, int]], int]:
    """Returns (work_intervals_months, intern_intervals_months, explicit_years_stated)."""
    work_intervals: List[Tuple[int, int]] = []
    intern_intervals: List[Tuple[int, int]] = []
    explicit_years = 0

    for m in re.findall(r"(\d+)\+?\s*(?:years?|yrs?)", block_text.lower()):
        val = int(m)
        if 0 < val <= 45:
            explicit_years = max(explicit_years, val)
    for word, val in WORD_NUMBERS.items():
        if re.search(rf"\b{word}\+?\s*(?:years?|yrs?)\b", block_text.lower()):
            explicit_years = max(explicit_years, val)

    date_pattern = re.compile(
        r"((?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|"
        r"aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+)?(?:19|20)\d{2})"
        r"\s*(?:-|–|—|\bto\b)\s*"
        r"((?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|"
        r"aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+)?(?:19|20)\d{2}|present|current|now|ongoing)",
        re.IGNORECASE,
    )

    for line in block_text.splitlines():
        line_lower = line.lower()
        is_intern_line = bool(re.search(r"\b(?:intern|internship|trainee|apprentice)\b", line_lower))
        for start_tok, end_tok in date_pattern.findall(line):
            s_m = _parse_month_year_token(start_tok, is_end=False)
            e_m = _parse_month_year_token(end_tok, is_end=True)
            if s_m and e_m and s_m <= e_m:
                if is_intern_line:
                    intern_intervals.append((s_m, e_m))
                else:
                    work_intervals.append((s_m, e_m))

    return work_intervals, intern_intervals, explicit_years


def parse_experience_details(text: str, sections: Optional[Dict[str, str]] = None) -> dict:
    if not (text or "").strip():
        return {
            "years_experience": 0,
            "work_months": 0,
            "internship_months": 0,
            "seniority_tier": "fresher",
            "date_uncertainty": True,
            "uncertainty_reason": "Resume text is empty.",
        }

    sec = sections or split_resume_sections(text)
    text_lower = text.lower()
    is_explicit_fresher = bool(
        re.search(r"\b(?:fresher|fresh\s+graduate|recent\s+graduate|entry[\s-]level)\b", sec["header"].lower() + " " + sec["summary"].lower())
    )

    # Extract intervals from work experience & internships (strictly excluding Education and Projects!)
    work_ivs: List[Tuple[int, int]] = []
    intern_ivs: List[Tuple[int, int]] = []
    explicit_years = 0

    if sec["experience"]:
        w_iv, i_iv, exp_y = _extract_intervals_from_block(sec["experience"])
        work_ivs.extend(w_iv)
        intern_ivs.extend(i_iv)
        explicit_years = max(explicit_years, exp_y)

    if sec["internships"]:
        w_iv, i_iv, _ = _extract_intervals_from_block(sec["internships"])
        # Everything inside dedicated Internships section counts as internship, not professional work
        intern_ivs.extend(w_iv)
        intern_ivs.extend(i_iv)

    # Also inspect summary/header for explicit stated experience like "5+ years of experience"
    for m in re.findall(r"(\d+)\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:[a-z/]+\s+){0,3}experience", (sec["header"] + "\n" + sec["summary"]).lower()):
        val = int(m)
        if 0 < val <= 45:
            explicit_years = max(explicit_years, val)
    for word, val in WORD_NUMBERS.items():
        if re.search(rf"\b{word}\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:[a-z/]+\s+){{0,3}}experience\b", (sec["header"] + "\n" + sec["summary"]).lower()):
            explicit_years = max(explicit_years, val)

    # Fallback when resume has NO section headings at all (e.g., short single-paragraph pasted resume)
    has_structured_sections = any(sec[k] for k in ("experience", "internships", "education", "projects"))
    if not has_structured_sections:
        w_iv, i_iv, exp_y = _extract_intervals_from_block(text)
        work_ivs.extend(w_iv)
        intern_ivs.extend(i_iv)
        explicit_years = max(explicit_years, exp_y)

    work_months = _merge_month_intervals(work_ivs)
    intern_months = _merge_month_intervals(intern_ivs)

    computed_years = max(explicit_years, round(work_months / 12.0))
    if explicit_years > 0 and work_months == 0:
        work_months = explicit_years * 12

    date_uncertainty = False
    uncertainty_reason = None
    if sec["experience"] and not work_ivs and explicit_years == 0:
        date_uncertainty = True
        uncertainty_reason = "Work experience section lists roles without explicit employment dates or duration."
    elif not sec["experience"] and not sec["internships"] and explicit_years == 0 and not is_explicit_fresher:
        date_uncertainty = True
        uncertainty_reason = "No dated employment history or years of experience stated; defaulting conservatively to 0 professional years."

    # Determine seniority tier
    if computed_years >= 5 or (computed_years >= 4 and re.search(r"\bsenior\b|\blead\b|\bprincipal\b", sec["header"].lower() + " " + sec["summary"].lower())):
        tier = "senior"
    elif computed_years >= 2:
        tier = "mid"
    elif work_months >= 6 or explicit_years == 1:
        tier = "junior"
    elif intern_months > 0 and not is_explicit_fresher:
        tier = "intern"
    else:
        tier = "fresher"

    return {
        "years_experience": computed_years,
        "work_months": work_months,
        "internship_months": intern_months,
        "seniority_tier": tier,
        "date_uncertainty": date_uncertainty,
        "uncertainty_reason": uncertainty_reason,
    }


def extract_experience(text: str) -> int:
    return parse_experience_details(text)["years_experience"]


def parse_resume_structured(text: str) -> dict:
    raw = (text or "").strip()
    if not raw:
        return {
            "candidate_name": "",
            "email": "",
            "phone": "",
            "skills": [],
            "demonstrated_skills": [],
            "mentioned_skills": [],
            "education": [],
            "work_experience": [],
            "internships": [],
            "academic_projects": [],
            "certifications": [],
            "years_experience": 0,
            "work_months": 0,
            "internship_months": 0,
            "seniority_tier": "fresher",
            "date_uncertainty": True,
            "uncertainty_reason": "Resume text is empty.",
        }

    sections = split_resume_sections(raw)
    lines = [ln.strip() for ln in raw.splitlines() if ln.strip()]

    email_match = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", raw)
    phone_match = re.search(r"(?:\+?\d[\d\s\-().]{7,}\d)", raw)
    candidate_name = ""
    if lines:
        first_line = re.sub(r"[*_`#]+", "", lines[0]).strip()
        if "@" not in first_line and len(first_line.split()) <= 5:
            candidate_name = first_line

    all_skills = extract_skills(raw)
    demo_corpus = "\n".join([sections["experience"], sections["internships"], sections["projects"]]).strip()
    if not demo_corpus:
        # Unstructured brief resume: check lines outside plain skills labels
        demo_corpus = "\n".join(
            ln for ln in lines if not ln.lower().startswith("skills:")
        )
    demonstrated = extract_skills(demo_corpus)
    demo_set = set(demonstrated)
    mentioned = [s for s in all_skills if s not in demo_set]

    exp_details = parse_experience_details(raw, sections)

    def _collect_items(block: str, limit: int = 8) -> List[str]:
        items = []
        for ln in (block or "").splitlines():
            cleaned = re.sub(r"^[\-\*\d\.\)\s]+", "", ln).strip()
            if cleaned and len(cleaned) >= 4:
                items.append(cleaned)
            if len(items) >= limit:
                break
        return items

    education_items = _collect_items(sections["education"], limit=6)
    if not education_items:
        for ln in lines:
            if re.search(r"\b(?:b\.?s\.?|bachelor|m\.?s\.?|master|ph\.?d|b\.?tech|m\.?tech|university|college|degree|diploma|cgpa|gpa)\b", ln, re.IGNORECASE):
                education_items.append(ln)

    work_items = _collect_items(sections["experience"], limit=8)
    intern_items = _collect_items(sections["internships"], limit=6)
    # Move explicit intern header entries from work_items to intern_items
    filtered_work = []
    for item in work_items:
        if re.search(r"\bintern(?:ship)?\b", item, re.IGNORECASE) and not any(v in item.lower() for v in ("built", "developed", "designed", "performed")):
            intern_items.append(item)
        else:
            filtered_work.append(item)

    project_items = _collect_items(sections["projects"], limit=8)
    cert_items = _collect_items(sections["certifications"], limit=6)

    return {
        "candidate_name": candidate_name,
        "email": email_match.group(0) if email_match else "",
        "phone": phone_match.group(0).strip() if phone_match else "",
        "skills": all_skills,
        "demonstrated_skills": demonstrated,
        "mentioned_skills": mentioned,
        "education": education_items[:6],
        "work_experience": filtered_work[:8],
        "internships": intern_items[:6],
        "academic_projects": project_items[:8],
        "certifications": cert_items[:6],
        **exp_details,
    }


def extract_required_experience(jd_text: str) -> int:
    if not jd_text:
        return 0
    lower = jd_text.lower()
    if re.search(r"\bfresh(?:er|ers|\s+graduates?)\b.*\bencouraged\b|\bopen\s+to\s+fresh|\b0\s*[-–]\s*[12]\s*years?\b", lower):
        return 0
    matches = re.findall(r"(\d+)\+?\s*(?:years?|yrs?)", lower)
    valid = [int(m) for m in matches if 0 < int(m) <= 25]
    return min(valid) if valid else 0


def parse_jd_structured(
    title: str,
    description: str,
    explicit_required_skills=None,
    explicit_preferred_skills=None,
    explicit_required_exp: int = 0,
    explicit_experience_level: str = "any",
    explicit_education: Optional[str] = None,
) -> dict:
    title_str = (title or "").strip()
    desc_str = (description or "").strip()
    full_jd = f"{title_str}\n{desc_str}".strip()
    lower = full_jd.lower()

    req_skills = parse_skill_input(explicit_required_skills)
    pref_skills = parse_skill_input(explicit_preferred_skills)

    # Split description into preferred vs general sections if JD contains Preferred / Bonus section
    pref_block = ""
    req_block = full_jd
    pref_split = re.split(
        r"(?im)^(?:#{1,3}\s*)?(?:preferred(?:\s+skills|\s+qualifications)?|nice\s+to\s+have|bonus(?:\s+skills)?|good\s+to\s+have)\s*:?\s*$",
        full_jd,
        maxsplit=1,
    )
    if len(pref_split) == 2:
        req_block, pref_block = pref_split[0], pref_split[1]
        if not pref_skills:
            pref_skills = extract_skills(pref_block)

    if not req_skills:
        req_skills = extract_skills(req_block)
    else:
        # Also include any additional essential skills explicitly required in the JD text if no preferred conflict
        pref_set = set(pref_skills)
        for sk in extract_skills(req_block):
            if sk not in req_skills and sk not in pref_set:
                # Only augment when JD explicitly mentions it inside requirements/qualifications/skills context
                if re.search(r"\b(required|must\s+have|proficient|experience\s+in|skills)\b", req_block, re.IGNORECASE):
                    req_skills.append(sk)

    # Deduplicate keeping order, ensure preferred doesn't overlap required
    req_set = set(req_skills)
    pref_skills = [s for s in pref_skills if s not in req_set]

    min_exp = int(explicit_required_exp or 0)
    if min_exp == 0:
        min_exp = extract_required_experience(full_jd)

    fresher_friendly = bool(
        re.search(
            r"\b(?:fresh\s*graduates?|fresher|entry[\s-]level|new\s+grad(?:uate)?s?|junior|intern)\b",
            lower,
        )
        and min_exp <= 1
    )
    if (explicit_experience_level or "").lower() in ("fresher", "intern", "entry", "junior") and min_exp <= 1:
        fresher_friendly = True

    if explicit_experience_level and explicit_experience_level.lower() not in ("any", ""):
        req_level = explicit_experience_level.lower()
    elif min_exp >= 5 or re.search(r"\b(?:senior|staff|principal|lead)\b", title_str.lower()):
        req_level = "senior"
    elif min_exp >= 2 or re.search(r"\bmid[\s-]?level\b", lower):
        req_level = "mid"
    elif fresher_friendly and min_exp == 0:
        req_level = "fresher"
    else:
        req_level = "junior"

    edu_req = (explicit_education or "").strip()
    if not edu_req:
        if re.search(r"\b(?:ph\.?d|doctorate)\b", lower):
            edu_req = "PhD / Doctorate"
        elif re.search(r"\b(?:master'?s|m\.?s\.?|m\.?tech)\b", lower):
            edu_req = "Master's Degree"
        elif re.search(r"\b(?:bachelor'?s|b\.?s\.?|b\.?tech|b\.?e\.?|computer\s+science|artificial\s+intelligence|degree)\b", lower):
            edu_req = "Bachelor's Degree in CS / AI / Related Field"

    responsibilities = []
    for ln in desc_str.splitlines():
        clean = ln.strip()
        if clean.startswith(("-", "*", "•")) and len(clean) > 6:
            responsibilities.append(re.sub(r"^[\-\*•\s]+", "", clean))

    return {
        "title": title_str,
        "required_skills": req_skills,
        "preferred_skills": pref_skills,
        "min_experience_years": min_exp,
        "fresher_friendly": fresher_friendly,
        "required_level": req_level,
        "education_requirement": edu_req,
        "responsibilities": responsibilities[:10],
    }
