import Link from "next/link";
import { UnifiedLayout } from "@/components/UnifiedLayout";

export default function AboutPage() {
  return (
    <UnifiedLayout showHero heroTitle="About InfoHub" heroSubtitle="We democratize education with expert-led courses for everyone.">
      {/* Mission Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
                Our Mission
              </h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                At InfoHub, we believe that education is the key to unlocking human potential. Our platform connects passionate teachers with eager learners, creating a global community of knowledge seekers.
              </p>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                We're committed to breaking down barriers to education by providing affordable, high-quality courses that can be accessed from anywhere in the world. Whether you're looking to advance your career, learn a new skill, or pursue a passion, InfoHub is here to support your journey.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/courses"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 text-center"
                >
                  🎓 Explore Courses
                </Link>
                <Link
                  href="/get-started"
                  className="border-2 border-blue-600 text-blue-600 px-8 py-3 rounded-xl font-semibold hover:bg-blue-600 hover:text-white transition-all transform hover:scale-105 text-center"
                >
                  🚀 Join Us
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl p-12 text-center">
                <div className="text-8xl mb-6">🎯</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Empowering Learners</h3>
                <p className="text-gray-600">
                  Every course, every lesson, every interaction is designed to inspire and empower learners to achieve their goals.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Our Core Values
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              These principles guide everything we do at InfoHub
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Value 1 */}
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center hover:shadow-xl transition-all transform hover:-translate-y-2">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">🌟</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Excellence</h3>
              <p className="text-gray-600">
                We maintain the highest standards of quality in our content, platform, and user experience.
              </p>
            </div>

            {/* Value 2 */}
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center hover:shadow-xl transition-all transform hover:-translate-y-2">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">🤝</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Community</h3>
              <p className="text-gray-600">
                We foster a supportive learning environment where everyone can grow and succeed together.
              </p>
            </div>

            {/* Value 3 */}
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center hover:shadow-xl transition-all transform hover:-translate-y-2">
              <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">💡</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Innovation</h3>
              <p className="text-gray-600">
                We continuously innovate our platform to provide the best possible learning experience.
              </p>
            </div>

            {/* Value 4 */}
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center hover:shadow-xl transition-all transform hover:-translate-y-2">
              <div className="w-20 h-20 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">🌍</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Accessibility</h3>
              <p className="text-gray-600">
                We believe education should be accessible to everyone, regardless of location or background.
              </p>
            </div>

            {/* Value 5 */}
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center hover:shadow-xl transition-all transform hover:-translate-y-2">
              <div className="w-20 h-20 bg-gradient-to-r from-red-500 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">🔒</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Trust</h3>
              <p className="text-gray-600">
                We build trust through transparency, security, and reliable service for our community.
              </p>
            </div>

            {/* Value 6 */}
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center hover:shadow-xl transition-all transform hover:-translate-y-2">
              <div className="w-20 h-20 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">📈</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Growth</h3>
              <p className="text-gray-600">
                We're committed to the growth of our learners, teachers, and platform.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              InfoHub by the Numbers
            </h2>
            <p className="text-xl text-blue-100">
              Our impact in numbers
            </p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl lg:text-6xl font-bold mb-2">500+</div>
              <div className="text-blue-100">Active Courses</div>
            </div>
            <div className="text-center">
              <div className="text-4xl lg:text-6xl font-bold mb-2">10K+</div>
              <div className="text-blue-100">Happy Students</div>
            </div>
            <div className="text-center">
              <div className="text-4xl lg:text-6xl font-bold mb-2">200+</div>
              <div className="text-blue-100">Expert Teachers</div>
            </div>
            <div className="text-center">
              <div className="text-4xl lg:text-6xl font-bold mb-2">95%</div>
              <div className="text-blue-100">Success Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Meet Our Team
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The passionate people behind InfoHub
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Team Member 1 */}
            <div className="bg-gray-50 rounded-2xl p-8 text-center hover:shadow-lg transition-all">
              <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl text-white font-bold">S</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Sarah Johnson</h3>
              <p className="text-blue-600 font-medium mb-4">CEO & Founder</p>
              <p className="text-gray-600">
                Former educator with 15+ years of experience in online learning and edtech innovation.
              </p>
            </div>

            {/* Team Member 2 */}
            <div className="bg-gray-50 rounded-2xl p-8 text-center hover:shadow-lg transition-all">
              <div className="w-24 h-24 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl text-white font-bold">M</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Mike Chen</h3>
              <p className="text-green-600 font-medium mb-4">CTO</p>
              <p className="text-gray-600">
                Tech leader with expertise in scalable platforms and cutting-edge learning technologies.
              </p>
            </div>

            {/* Team Member 3 */}
            <div className="bg-gray-50 rounded-2xl p-8 text-center hover:shadow-lg transition-all">
              <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl text-white font-bold">E</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Emma Davis</h3>
              <p className="text-purple-600 font-medium mb-4">Head of Content</p>
              <p className="text-gray-600">
                Curriculum specialist dedicated to ensuring the highest quality of educational content.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Ready to Join Our Mission?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Whether you're a teacher looking to share your knowledge or a student ready to learn, we'd love to have you as part of our community.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/get-started"
              className="bg-white text-blue-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-xl"
            >
              🚀 Get Started Today
            </Link>
            <Link
              href="/contact"
              className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-blue-600 transition-all transform hover:scale-105"
            >
              📧 Contact Us
            </Link>
          </div>
        </div>
      </section>
    </UnifiedLayout>
  );
}
