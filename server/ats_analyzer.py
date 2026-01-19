import sys
import json
import os
import google.generativeai as genai
from pypdf import PdfReader
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def extract_text_from_pdf(pdf_path):
    
    try:
        reader = PdfReader(pdf_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text()
        return text
    except Exception as e:
        return str(e)

def analyze_resume(resume_text, job_title, job_description):
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return {
            "atsScore": 0,
            "matchedSkills": [],
            "missingSkills": [],
            "strengths": [],
            "weaknesses": ["Configuration Error"],
            "suggestions": ["Please add your GEMINI_API_KEY to the environment variables (Secrets in Replit)."],
            "summary": "Analysis could not start because the Gemini API key is missing."
        }

    genai.configure(api_key=api_key)
    
    # Use a standard model that is widely available
    model = genai.GenerativeModel('gemini-2.5-flash')

    prompt = f"""
    Act as an expert Application Tracking System (ATS) and Career Coach.
    Analyze the following resume against the provided job description for the role of {job_title}.

    Job Description:
    {job_description}

    Resume Text:
    {resume_text}

    Provide the output strictly in the following JSON format (no markdown code blocks, just raw JSON):
    {{
        "atsScore": <number 0-100 based on keyword matching and relevance>,
        "matchedSkills": [<list of matching skills found in resume>],
        "missingSkills": [<list of important skills from JD missing in resume>],
        "strengths": [<list of strong points in the resume>],
        "weaknesses": [<list of areas needing improvement>],
        "suggestions": [<list of actionable advice to improve the resume>],
        "summary": "<A brief professional summary of the fit>"
    }}
    
    Ensure the score is realistic and calculated based on the match. Do not be overly generous. 
    Different inputs must yield different results.
    """

    try:
        response = model.generate_content(prompt)
        text_response = response.text.strip()
        
        # More robust JSON extraction
        if "```json" in text_response:
            text_response = text_response.split("```json")[1].split("```")[0].strip()
        elif "```" in text_response:
            text_response = text_response.split("```")[1].split("```")[0].strip()
            
        return json.loads(text_response)
    except Exception as e:
        return {
            "atsScore": 0,
            "matchedSkills": [],
            "missingSkills": [],
            "strengths": [],
            "weaknesses": ["Analysis Error"],
            "suggestions": [f"Error: {str(e)}"],
            "summary": "The AI encountered an issue while analyzing the resume."
        }

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print(json.dumps({"error": "Missing arguments"}))
        sys.exit(1)

    file_path = sys.argv[1]
    job_title = sys.argv[2]
    job_description = sys.argv[3]

    resume_text = extract_text_from_pdf(file_path)
    
    if not resume_text:
        print(json.dumps({"error": "Could not extract text from PDF"}))
        sys.exit(1)

    result = analyze_resume(resume_text, job_title, job_description)
    print(json.dumps(result))
