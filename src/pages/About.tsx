import React from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Github, Linkedin, Globe, ArrowLeft, Server, Cpu, Shield, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import afifProfile from '../assets/afif-profile.jpg';

export const About: React.FC = () => {
  useDocumentMeta(
    'About — Resumify',
    'Learn about Resumify (Professional Resume & CV Studio), an open-source, privacy-first ATS resume builder created by M. H. A. Afif.'
  );
  return (
    <div className="min-h-screen bg-gradient-secondary">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back button */}
          <Link
            to="/resume-maker"
            className="inline-flex items-center gap-2 mb-8 text-primary hover:text-primary-hover transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Resume Builder
          </Link>

          {/* Header */}
          <div className="text-center mb-10 sm:mb-12">
            <h1 className="text-3xl sm:text-4xl font-bold text-gradient mb-3">
              About the Developer
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary">
              Meet the creator behind Resumify
            </p>
          </div>

          {/* Main card */}
          <Card className="mb-8 resume-shadow">
            <CardHeader className="text-center pb-6">
              <div className="w-24 h-24 sm:w-32 sm:h-32 mx-auto mb-6 rounded-full overflow-hidden border-2 border-primary/20 shadow-md bg-white">
                <img
                  src={afifProfile}
                  alt="M. H. A. Afif"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <CardTitle className="text-2xl sm:text-3xl font-bold mb-2">
                Mustahoshin Hossain Ahamed Afif
              </CardTitle>
              <p className="text-lg sm:text-xl text-text-secondary font-medium">M. H. A. Afif</p>
              <p className="text-text-light font-medium">IT Professional</p>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="text-center">
                <p className="text-base sm:text-lg text-text-secondary leading-relaxed">
                  IT professional passionate about building reliable systems, practical tools, and seamless digital workflows.
                  Resumify — Professional Resume &amp; CV Studio — was built to help job seekers craft clean, ATS-friendly resumes with zero friction. <em>Your Career. Your Story. Your Format.</em>
                </p>
              </div>

              {/* Focus Areas */}
              <div className="grid sm:grid-cols-3 gap-6 mt-8">
                <div className="text-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 rounded-full bg-resume-blue/10 flex items-center justify-center">
                    <Server className="w-7 h-7 sm:w-8 sm:h-8 text-resume-blue" />
                  </div>
                  <h3 className="font-semibold mb-2">IT Systems &amp; Cloud</h3>
                  <p className="text-sm text-text-secondary">Cloud platforms, networking, and infrastructure</p>
                </div>

                <div className="text-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 rounded-full bg-resume-green/10 flex items-center justify-center">
                    <Cpu className="w-7 h-7 sm:w-8 sm:h-8 text-resume-green" />
                  </div>
                  <h3 className="font-semibold mb-2">Systems Integration</h3>
                  <p className="text-sm text-text-secondary">Software, hardware &amp; IoT solutions</p>
                </div>

                <div className="text-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 rounded-full bg-resume-purple/10 flex items-center justify-center">
                    <Shield className="w-7 h-7 sm:w-8 sm:h-8 text-resume-purple" />
                  </div>
                  <h3 className="font-semibold mb-2">Secure &amp; Reliable Tools</h3>
                  <p className="text-sm text-text-secondary">Privacy-first, user-centered applications</p>
                </div>
              </div>

              {/* Connect section */}
              <div className="border-t border-border pt-6">
                <h3 className="text-xl font-semibold text-center mb-6">Connect &amp; Portfolio</h3>
                <div className="flex flex-wrap justify-center gap-4">
                  <Button asChild variant="default" className="flex items-center gap-2 resume-hover">
                    <a
                      href="https://afif.systemsage.tech/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Globe className="w-5 h-5" />
                      Website
                    </a>
                  </Button>

                  <Button asChild variant="outline" className="flex items-center gap-2 resume-hover">
                    <a
                      href="https://www.linkedin.com/in/mha-afif/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Linkedin className="w-5 h-5" />
                      LinkedIn
                    </a>
                  </Button>

                  <Button asChild variant="outline" className="flex items-center gap-2 resume-hover">
                    <a
                      href="https://github.com/Afif718"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github className="w-5 h-5" />
                      GitHub
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Project info */}
          <Card className="resume-shadow">
            <CardContent className="pt-6">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">About Resumify</h3>
                <p className="text-text-secondary leading-relaxed">
                  This application was built with React, TypeScript, and Tailwind CSS. It features real-time preview,
                  multiple professional templates, auto-saving, and direct ATS-friendly vector PDF generation.
                  The goal is to make creating professional resumes accessible and enjoyable for everyone.
                </p>

                <div className="mt-6 pt-6 border-t border-border">
                  <p className="text-sm text-text-light">
                    Made with <Heart className="w-4 h-4 inline text-resume-red" /> for job seekers everywhere
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
