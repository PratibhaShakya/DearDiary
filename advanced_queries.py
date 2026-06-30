from database import get_collection
import re

resumes = get_collection()

# 1. Skill-Based Queries

def find_python_developers():
    """Find all Python developers"""
    return list(resumes.find({"skills.technical.programming_languages.name": "Python"}))

def find_python_and_django():
    """Find candidates who know both Python AND Django (must-have-all stack)"""
    return list(resumes.find({
        "$and": [
            {"skills.technical.programming_languages": {"$elemMatch": {"name": "Python"}}},
            {"skills.technical.frameworks": {"$elemMatch": {"name": "Django"}}}
        ]
    }))

def find_frontend_candidates():
    """Find frontend candidates (any of: React, Vue, Angular)"""
    return list(resumes.find({
        "skills.technical.frameworks.name": {"$in": ["React", "Vue", "Angular"]}
    }))

def find_fullstack_candidates():
    """Find full-stack candidates (knows both frontend framework AND backend language)"""
    return list(resumes.find({
        "$and": [
            {"skills.technical.frameworks.name": {"$in": ["React", "Vue", "Angular"]}},
            {"skills.technical.programming_languages.name": {"$in": ["Java", "Python", "Node.js"]}}
        ]
    }))

def find_by_skill_proficiency(language, level):
    """Find candidates by skill proficiency level"""
    return list(resumes.find({
        "skills.technical.programming_languages": {
            "$elemMatch": {"name": language, "level": level}
        }
    }))

def find_polyglots(min_languages=3):
    """Find candidates with 3 or more programming languages"""
    return list(resumes.find({
        "$expr": {"$gte": [{"$size": {"$ifNull": ["$skills.technical.programming_languages", []]}}, min_languages]}
    }))

# 2. Experience-Based Queries

def find_senior_developers():
    """Find senior developers only"""
    return list(resumes.find({"experience.level": "senior"}))

def find_freshers():
    """Find freshers / entry level"""
    return list(resumes.find({
        "$or": [
            {"experience.level": "entry"},
            {"experience.company": "Fresher"}
        ]
    }))

def find_currently_employed():
    """Find candidates currently employed"""
    return list(resumes.find({"experience.dates.end": re.compile(r"^present$", re.I)}))

def find_by_job_title(title):
    """Find by exact job title"""
    return list(resumes.find({"experience.title": title}))

def find_specific_role_level(title, level):
    """Find candidates with a specific title at a specific level"""
    return list(resumes.find({
        "experience": {
            "$elemMatch": {"title": title, "level": level}
        }
    }))

def find_by_tech_in_job(tech):
    """Find candidates who have worked with a specific technology in their job"""
    return list(resumes.find({"experience.technical_environment.technologies": tech}))

# 3. Education-Based Queries

def find_masters_degree():
    """Find candidates with a Master's degree (handling naming inconsistencies)"""
    masters_variants = ["ME", "Master", "Masters", "M.Sc.", "MSc", "MCA", "MBA"]
    return list(resumes.find({"education.degree.level": {"$in": masters_variants}}))

def find_computer_engineering():
    """Find candidates with Computer Engineering background"""
    return list(resumes.find({"education.degree.field": "Computer Engineering"}))

def find_graduated_before(year):
    """Find candidates who graduated before a certain year"""
    return list(resumes.find({"education.dates.expected_graduation": {"$lte": f"{year}-01"}}))

def find_dual_degree(deg1="Bachelor", deg2="Master"):
    """Find candidates with both B.E and M.E degrees (or levels)"""
    return list(resumes.find({
        "$and": [
            {"education": {"$elemMatch": {"degree.level": re.compile(deg1, re.I)}}},
            {"education": {"$elemMatch": {"degree.level": re.compile(deg2, re.I)}}}
        ]
    }))

# 4. Aggregation / Analytics Queries

def count_by_title():
    """Count candidates per job title"""
    pipeline = [
        {"$unwind": "$experience"},
        {"$group": {"_id": "$experience.title", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    return list(resumes.aggregate(pipeline))

def experience_level_distribution():
    """Count candidates per experience level"""
    pipeline = [
        {"$unwind": "$experience"},
        {"$group": {"_id": "$experience.level", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    return list(resumes.aggregate(pipeline))

def common_languages():
    """Most common programming languages across all resumes"""
    pipeline = [
        {"$unwind": "$skills.technical.programming_languages"},
        {"$group": {"_id": "$skills.technical.programming_languages.name", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    return list(resumes.aggregate(pipeline))

def candidates_per_city():
    """Candidates per city"""
    pipeline = [
        {"$group": {"_id": "$personal_info.location.city", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    return list(resumes.aggregate(pipeline))

# 5. Full-Text / Summary Queries

def search_summary(keyword):
    """Search by keyword in summary (regex)"""
    return list(resumes.find({"personal_info.summary": re.compile(keyword, re.I)}))

def search_responsibilities(keyword):
    """Find candidates who mention a technology in their responsibilities"""
    return list(resumes.find({"experience.responsibilities": re.compile(keyword, re.I)}))

# 6. Composite / Recruiter Scenario Queries

def recruiter_scenario_senior_python_django():
    """'Senior Python developer with Django, currently working'"""
    return list(resumes.find({
        "$and": [
            {"experience.level": "senior"},
            {"skills.technical.programming_languages.name": "Python"},
            {"skills.technical.frameworks.name": "Django"},
            {"experience.dates.end": re.compile(r"^present$", re.I)}
        ]
    }))

def overqualified_fresher():
    """'Entry level candidate with a Master's degree'"""
    masters_variants = ["ME", "Master", "Masters", "M.Sc.", "MSc", "MCA", "MBA"]
    return list(resumes.find({
        "$and": [
            {"experience.level": {"$in": ["entry", "entry-level"]}},
            {"education.degree.level": {"$in": masters_variants}}
        ]
    }))
