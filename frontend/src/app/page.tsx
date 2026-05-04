'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Swords, Trophy, BookOpen, Users, ChevronRight, Zap } from 'lucide-react';

export default function HomePage() {
  const features = [
    {
      icon: <Swords className="w-8 h-8" />,
      title: '实时对战',
      description: '与全球训练师在线对战，检验你的队伍搭配',
                href: '/battle/setup',
      color: 'from-red-500 to-orange-500'
    },
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: '宝可梦图鉴',
      description: '探索完整的宝可梦数据库，查看属性与技能',
      href: '/pokedex',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: <Trophy className="w-8 h-8" />,
      title: '排行榜',
      description: '攀登冠军殿堂，成为最强训练师',
      href: '/leaderboard',
      color: 'from-yellow-500 to-amber-500'
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: '训练师社区',
      description: '分享攻略、交流心得、组建战队',
      href: '/trainers',
      color: 'from-green-500 to-emerald-500'
    }
  ];

  return (
    <div className="min-h-screen bg-pokemon-dark">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-pokemon-accent/20 via-pokemon-dark to-pokemon-dark" />
        
        <div className="relative max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <Zap className="w-8 h-8 text-pokemon-yellow" />
              <span className="text-pokemon-yellow font-bold tracking-wider">宝可梦冠军殿堂</span>
              <Zap className="w-8 h-8 text-pokemon-yellow" />
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="text-white">Pokémon</span>{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pokemon-red to-orange-500">
                Champions
              </span>
            </h1>
            
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
              成为最强的宝可梦训练师！收集、培养、对战，
              <br />
              在冠军殿堂留下你的名字！
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/battle/setup"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-pokemon-red to-red-600 rounded-xl font-bold text-white hover:scale-105 transition-transform animate-pulse-glow"
              >
                <Swords className="w-5 h-5" />
                开始对战
                <ChevronRight className="w-5 h-5" />
              </Link>
              <Link
                href="/pokedex"
                className="inline-flex items-center gap-2 px-8 py-4 bg-pokemon-card border border-pokemon-accent rounded-xl font-bold text-white hover:bg-pokemon-accent transition-colors"
              >
                <BookOpen className="w-5 h-5" />
                探索图鉴
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="grid grid-cols-3 gap-6 max-w-lg mx-auto mt-16"
          >
            <div className="bg-pokemon-card/50 backdrop-blur rounded-xl p-4 border border-pokemon-accent/30">
              <div className="text-3xl font-bold text-pokemon-yellow">151</div>
              <div className="text-sm text-gray-400">只宝可梦</div>
            </div>
            <div className="bg-pokemon-card/50 backdrop-blur rounded-xl p-4 border border-pokemon-accent/30">
              <div className="text-3xl font-bold text-pokemon-red">5</div>
              <div className="text-sm text-gray-400">位训练师</div>
            </div>
            <div className="bg-pokemon-card/50 backdrop-blur rounded-xl p-4 border border-pokemon-accent/30">
              <div className="text-3xl font-bold text-blue-400">3</div>
              <div className="text-sm text-gray-400">场对战</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            探索 <span className="text-pokemon-red">功能</span>
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link
                  href={feature.href}
                  className="group block p-6 bg-pokemon-card rounded-xl border border-pokemon-accent/30 hover:border-pokemon-accent transition-all hover:scale-[1.02]"
                >
                  <div className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${feature.color} mb-4 group-hover:animate-float`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-gray-400">{feature.description}</p>
                  <div className="mt-4 flex items-center text-sm text-pokemon-red opacity-0 group-hover:opacity-100 transition-opacity">
                    了解更多 <ChevronRight className="w-4 h-4" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-pokemon-accent/20">
        <div className="max-w-6xl mx-auto text-center text-gray-500 text-sm">
          <p>Pokémon Champions © 2026 - 粉丝作品，非官方</p>
          <p className="mt-1">Pokémon 是任天堂/The Pokémon Company 的商标</p>
        </div>
      </footer>
    </div>
  );
}
