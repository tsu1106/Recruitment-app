import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_URL } from './api.config';

export interface Job {
  _id: string;
  title: string;
  description?: string;
  isOpen?: boolean;
  tasks?: string[];
  requiredSkills?: string[];
  experienceYears?: number;
  salary?: { min?: number; max?: number; currency?: string };
  workMode: 'remote' | 'onsite' | 'hybrid';
  location?: string;
  company?: { _id: string; name: string };
  createdAt: string;
}

export interface ResumeData {
  headline: string;
  summary: string;
  skills: string[];
  experience: { title: string; company: string; startDate: string; endDate: string; description: string }[];
  education: { degree: string; school: string; year: number | null }[];
  languages: string[];
}

export interface MyApplication {
  _id: string;
  status: 'pending' | 'interview' | 'accepted' | 'rejected';
  interviewDate?: string;
  createdAt: string;
  job: { _id: string; title: string; workMode: string; location?: string };
}
export type AppStatus = 'pending' | 'interview' | 'accepted' | 'rejected';

export interface Applicant {
  _id: string;
  score?: number;
  scoringStatus: 'pending' | 'done' | 'failed';
  status: AppStatus;
  interviewDate?: string;
  createdAt: string;
  aiAnalysis?: { strengths: string[]; gaps: string[]; summary: string };
  applicant: { _id: string; name: string; email: string };
}

export interface ApplicantsResponse {
  hiddenCount: number;
  applications: Applicant[];
}

export interface ApplicationDetail extends Applicant {
  resumeSnapshot?: ResumeData;
  job: Job;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  listJobs(search?: string, workMode?: string) {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (workMode) params = params.set('workMode', workMode);
    return this.http.get<Job[]>(`${API_URL}/jobs`, { params });
  }

  getJob(id: string) {
    return this.http.get<Job>(`${API_URL}/jobs/${id}`);
  }

  getResume() {
    return this.http.get<ResumeData>(`${API_URL}/resume/me`);
  }

  saveResume(data: ResumeData) {
    return this.http.put<ResumeData>(`${API_URL}/resume/me`, data);
  }

  apply(jobId: string) {
    return this.http.post<{ message: string; id: string }>(`${API_URL}/applications`, { jobId });
  }

  myApplications() {
    return this.http.get<MyApplication[]>(`${API_URL}/applications/mine`);
  }
  myJobs() {
    return this.http.get<Job[]>(`${API_URL}/jobs/mine`);
  }

  createJob(body: object) {
    return this.http.post<Job>(`${API_URL}/jobs`, body);
  }

  updateJob(id: string, body: object) {
    return this.http.put<Job>(`${API_URL}/jobs/${id}`, body);
  }

  deleteJob(id: string) {
    return this.http.delete<{ message: string }>(`${API_URL}/jobs/${id}`);
  }

  jobApplicants(jobId: string, showLowScores: boolean) {
    const params = new HttpParams().set('showLowScores', showLowScores);
    return this.http.get<ApplicantsResponse>(`${API_URL}/applications/job/${jobId}`, { params });
  }

  getApplication(id: string) {
    return this.http.get<ApplicationDetail>(`${API_URL}/applications/${id}`);
  }

  setStatus(id: string, status: AppStatus, interviewDate?: string) {
    return this.http.patch<Applicant>(`${API_URL}/applications/${id}/status`, { status, interviewDate });
  }

  rescore(id: string) {
    return this.http.post<Applicant>(`${API_URL}/applications/${id}/rescore`, {});
  }
}