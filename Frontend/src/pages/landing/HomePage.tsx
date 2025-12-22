import { motion, useScroll, useTransform, useInView } from "framer-motion";
import Footer from "../../components/layout/Footer.tsx";
import { Link } from "react-router-dom";
import {
  Zap,
  Leaf,
  MapPin,
  RefreshCw,
  ArrowRight,
  Upload,
  Settings,
  Bell,
  CheckCircle,
  TrendingDown,
  Fuel,
  BarChart3,
  Brain,
  Users,
  Star,
  HelpCircle,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Navbar } from "@/components/layout/Navbar";
import { TruckAnimation } from "@/components/animations/TruckAnimation";

import { useSelector } from "react-redux";

export default function HomePage() {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const user = useSelector((store: any) => store.auth.user);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ================= HERO SECTION ================= */}
      <section className="relative min-h-screen overflow-hidden pt-16 md:pt-20 ">
        {/* Background layers */}
        <div className="absolute inset-0 gradient-mesh pointer-events-none" />
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />

        <div className="relative z-10 container mx-auto px-4 py-12 md:py-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* ========== LEFT CONTENT ========== */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="space-y-8 text-center lg:text-left"
            >
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex mx-auto lg:mx-0 items-center gap-2 rounded-full bg-primary/10 px-5 py-2 text-sm font-medium text-primary"
              >
                <Zap className="h-4 w-4" />
                Smart Logistics Optimization Platform
              </motion.div>

              {/* Heading */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="text-4xl md:text-5xl lg:text-6xl font-bold font-display leading-tight"
              >
                Build a <span className="text-orange-500">Smarter</span>{" "}
                Logistics Network
                <br />
                with{" "}
                <span className="bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
                  CargoMesh
                </span>
              </motion.h1>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0"
              >
                Join a growing ecosystem of warehouses and truck dealers using
                intelligent optimization to reduce cost, time, and CO₂
                emissions.
              </motion.p>

              {/* COMMUNITY CTA CARD (only if not logged in) */}
              {!user && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="relative mt-6"
                >
                  <div className="relative rounded-2xl border bg-card/80 backdrop-blur-md p-6 shadow-xl overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-primary/10 pointer-events-none" />

                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold">
                          🚀 Be part of the CargoMesh community
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Create a free account and start optimizing shipments
                          smarter.
                        </p>
                      </div>

                      <Button
                        asChild
                        variant="hero"
                        size="lg"
                        className="w-full sm:w-auto group"
                      >
                        <Link to="/signup">
                          Join Now
                          <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="flex flex-wrap justify-center lg:justify-start gap-6 pt-6"
              >
                <Stat value="Smart" label="Load Optimization" />
                <Stat value="Live" label="Truck Tracking" />
                <Stat value="CO₂" label="Impact Estimation" />
              </motion.div>
            </motion.div>

            {/* ========== RIGHT VISUAL ========== */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="relative"
            >
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative"
              >
                <div className="absolute inset-0 gradient-primary rounded-3xl blur-3xl opacity-30" />

                <div className="relative bg-card rounded-3xl p-6 md:p-8 shadow-2xl border">
                  <TruckAnimation className="w-full h-56 md:h-64" />
                </div>
              </motion.div>

              {/* Floating cards */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 }}
                className="hidden md:flex absolute -left-10 top-20 bg-card rounded-xl p-4 shadow-lg border animate-float"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-success/10 p-2">
                    <Leaf className="h-5 w-5 text-success" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">CO₂ Impact</p>
                    <p className="text-base font-semibold">
                      Calculated Per Trip
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.2 }}
                className="hidden md:flex absolute -right-10 bottom-20 bg-card rounded-xl p-4 shadow-lg border animate-float"
                style={{ animationDelay: "1s" }}
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Optimization</p>
                    <p className="text-base font-semibold">
                      Auto & Manual Modes
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Bottom moving truck */}
        <div className="absolute bottom-0 left-0 right-0 h-20 overflow-hidden opacity-10 pointer-events-none">
          <motion.div
            animate={{ x: ["100%", "-100%"] }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          >
            <TruckAnimation className="w-32 h-20" animate={false} />
          </motion.div>
        </div>
      </section>
      {/* ================= END HERO ================= */}

      {/* ================= FEATURES SECTION ================= */}
      <section
        id="features"
        className="relative py-24 bg-muted/30 overflow-hidden"
      >
        {/* Soft background accents */}
        <div className="absolute -top-32 -left-32 h-96 w-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -right-32 h-96 w-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block mb-4 rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
              Platform Capabilities
            </span>

            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              Powerful Features for{" "}
              <span className="text-orange-500">Modern Logistics</span>
            </h2>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to streamline operations, reduce cost, and run
              a smarter logistics network.
            </p>
          </motion.div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={Brain}
              title="Smart Optimization"
              description="AI-driven algorithms match shipments to the most suitable trucks, maximizing capacity utilization."
              delay={0}
            />
            <FeatureCard
              icon={Leaf}
              title="CO₂ Reduction"
              description="Track emissions per trip and reduce environmental impact through optimized routing."
              delay={0.1}
            />
            <FeatureCard
              icon={MapPin}
              title="Real-Time Tracking"
              description="Live shipment tracking with route checkpoints, ETA updates, and progress status."
              delay={0.2}
            />
            <FeatureCard
              icon={RefreshCw}
              title="Warehouse–Dealer Sync"
              description="Instant coordination between warehouses and dealers with approvals and updates."
              delay={0.3}
            />
          </div>

          {/* Supporting line */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="mt-14 text-center text-sm text-muted-foreground"
          >
            Built to scale from small warehouses to enterprise logistics
            operations.
          </motion.p>
        </div>
      </section>
      {/* ================= END FEATURES ================= */}

      {/* ================= SLIDING TRUST STRIP ================= */}
      <section className="py-16 bg-muted/40 overflow-hidden">
        <div className="relative">
          <motion.div
            className="flex gap-6 w-max"
            animate={{ x: ["0%", "-50%"] }}
            transition={{
              repeat: Infinity,
              duration: 25,
              ease: "linear",
            }}
          >
            {/* First set */}
            <TrustCard
              title="Secure Authentication"
              desc="JWT-based login & access control"
            />
            <TrustCard
              title="Role-Based Access"
              desc="Warehouse, Dealer & Admin flows"
            />
            <TrustCard
              title="Data-Driven Optimization"
              desc="Intelligent truck & route matching"
            />
            <TrustCard
              title="Scalable Architecture"
              desc="Built with modular backend design"
            />

            {/* Duplicate set (for seamless loop) */}
            <TrustCard
              title="Secure Authentication"
              desc="JWT-based login & access control"
            />
            <TrustCard
              title="Role-Based Access"
              desc="Warehouse, Dealer & Admin flows"
            />
            <TrustCard
              title="Data-Driven Optimization"
              desc="Intelligent truck & route matching"
            />
            <TrustCard
              title="Scalable Architecture"
              desc="Built with modular backend design"
            />
          </motion.div>
        </div>
      </section>
      {/* ================= END SLIDING TRUST STRIP ================= */}

      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className="relative py-24 overflow-hidden">
        {/* Background accents */}
        <div className="absolute -top-32 right-0 h-96 w-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -left-32 h-96 w-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-20"
          >
            <span className="inline-block mb-4 rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
              Workflow
            </span>

            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              How <span className="text-orange-500">CargoMesh</span> Works
            </h2>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From shipment creation to live tracking — everything flows in four
              simple, intelligent steps.
            </p>
          </motion.div>

          {/* Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 relative">
            <StepCard
              number={1}
              icon={Upload}
              title="Upload Shipment"
              description="Enter cargo dimensions, weight, origin, destination, and delivery constraints."
              delay={0}
            />
            <StepCard
              number={2}
              icon={Settings}
              title="AI Optimization"
              description="Our engine evaluates capacity, routes, cost, and CO₂ impact to find the best match."
              delay={0.15}
            />
            <StepCard
              number={3}
              icon={Bell}
              title="Dealer Notification"
              description="Truck dealers receive instant alerts and can accept or reject bookings."
              delay={0.3}
            />
            <StepCard
              number={4}
              icon={CheckCircle}
              title="Live Tracking"
              description="Track shipments with ETA, checkpoints, and analytics until delivery."
              delay={0.45}
            />
          </div>

          {/* Bottom note */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
            className="mt-16 text-center text-sm text-muted-foreground"
          >
            Designed to minimize empty runs, reduce emissions, and maximize
            efficiency.
          </motion.p>
        </div>
      </section>
      {/* ================= END HOW IT WORKS ================= */}

      {/* ================= IMPACT SECTION ================= */}
      <section
        id="impact"
        className="relative py-24 overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5"
      >
        {/* Background glow */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[28rem] w-[28rem] rounded-full bg-orange-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -left-40 h-96 w-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block mb-4 rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
              Measurable Results
            </span>

            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              Real <span className="text-orange-500">Impact</span> in Numbers
            </h2>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              CargoMesh delivers tangible improvements across cost, efficiency,
              and sustainability.
            </p>
          </motion.div>

          {/* Impact cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <ImpactCard
              icon={Leaf}
              value="2.4M"
              suffix=" tons"
              label="CO₂ Saved Annually"
              description="Reduced carbon emissions through optimized routes and loading."
              delay={0}
            />
            <ImpactCard
              icon={TrendingDown}
              value="45"
              suffix="%"
              label="Cost Reduction"
              description="Lower transportation costs through better utilization."
              delay={0.1}
            />
            <ImpactCard
              icon={BarChart3}
              value="94"
              suffix="%"
              label="Truck Utilization"
              description="Maximized capacity usage across all active shipments."
              delay={0.2}
            />
            <ImpactCard
              icon={Users}
              value="500"
              suffix="+"
              label="Happy Customers"
              description="Warehouses and dealers actively using CargoMesh."
              delay={0.3}
            />
          </div>

          {/* Footnote */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
            className="mt-16 text-center text-sm text-muted-foreground"
          >
            *Metrics are aggregated from platform activity over the past year.
          </motion.p>
        </div>
      </section>
      {/* ================= END IMPACT ================= */}

      {/* ================= WHY CARGOMESH ================= */}
      <section id="why-cargomesh" className="relative py-24 overflow-hidden">
        {/* Dark background layers */}
        <div className="absolute inset-0 gradient-dark pointer-events-none" />
        <div className="absolute inset-0 gradient-mesh opacity-30 pointer-events-none" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[28rem] w-[28rem] rounded-full bg-accent/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="space-y-10"
            >
              <div className="space-y-4">
                <span className="inline-block rounded-full bg-accent/20 px-4 py-1 text-sm font-medium text-accent">
                  Why CargoMesh
                </span>

                <h2 className="text-3xl md:text-4xl font-bold font-display text-primary-foreground">
                  Built for{" "}
                  <span className="text-accent">Modern Logistics</span>
                </h2>

                <p className="text-lg text-primary-foreground/80 max-w-xl">
                  CargoMesh is designed to solve real logistics challenges — not
                  just move data, but optimize decisions across the supply
                  chain.
                </p>
              </div>

              {/* Benefits */}
              <div className="space-y-6">
                <BenefitItem
                  icon={TrendingDown}
                  title="Reduces Empty Runs"
                  description="Match shipments intelligently to minimize empty or underutilized trips."
                />
                <BenefitItem
                  icon={Fuel}
                  title="Saves Fuel & Cost"
                  description="Optimized loading and routing directly reduce fuel consumption."
                />
                <BenefitItem
                  icon={BarChart3}
                  title="Maximized Utilization"
                  description="Ensure every truck operates near optimal capacity."
                />
                <BenefitItem
                  icon={Brain}
                  title="Smart, Actionable Analytics"
                  description="Turn operational data into insights that improve future decisions."
                />
              </div>
            </motion.div>

            {/* Right visual */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative"
              >
                <div className="absolute inset-0 rounded-3xl bg-accent/20 blur-3xl opacity-40" />

                <div className="relative rounded-3xl bg-card/10 backdrop-blur-xl p-8 border border-primary-foreground/10 shadow-2xl">
                  <TruckAnimation className="w-full h-64" />
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>
      {/* ================= END WHY CARGOMESH ================= */}

      {/* ================= FINAL CTA SECTION ================= */}
      <section className="relative py-24 overflow-hidden bg-muted/30">
        {/* Background glow */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-[28rem] w-[28rem] rounded-full bg-orange-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -right-32 h-96 w-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl text-center space-y-8"
          >
            {/* Badge */}
            <span className="inline-block rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
              Get Started
            </span>

            {/* Heading */}
            <h2 className="text-3xl md:text-4xl font-bold font-display">
              Ready to Build a{" "}
              <span className="text-orange-500">Smarter Logistics Network</span>
              ?
            </h2>

            {/* Description */}
            <p className="text-lg text-muted-foreground">
              Join warehouses and truck dealers already using CargoMesh to
              reduce empty runs, lower costs, and track shipments intelligently
              — all in one platform.
            </p>

            {/* CTA Card */}
            {!user && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="relative mt-6"
              >
                <div className="relative rounded-2xl border bg-card/80 backdrop-blur-md p-6 shadow-xl overflow-hidden">
                  {/* Subtle gradient */}
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-primary/10 pointer-events-none" />

                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="text-left">
                      <h3 className="text-lg font-semibold">
                        🚀 Start your free CargoMesh account
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        No credit card required • Set up in minutes
                      </p>
                    </div>

                    <Button
                      asChild
                      variant="hero"
                      size="lg"
                      className="group w-full sm:w-auto"
                    >
                      <Link to="/signup">
                        Join the Community
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Trust line */}
            <p className="text-xs text-muted-foreground pt-4">
              Trusted by warehouses and logistics teams building more
              sustainable supply chains.
            </p>
          </motion.div>
        </div>
      </section>
      {/* ================= END CTA ================= */}

      {/* ================= TESTIMONIALS ================= */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="inline-block mb-4 rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
              Pilot Feedback
            </span>

            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              What Early Users Are Saying
            </h2>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Feedback from pilot users testing CargoMesh in real logistics
              scenarios.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Testimonial 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border bg-card p-6 shadow-sm"
            >
              <p className="text-muted-foreground italic">
                “CargoMesh helped us reduce empty trips by nearly 30% within a
                week. The booking flow and visibility are far better than manual
                coordination.”
              </p>

              <div className="mt-4">
                <p className="font-semibold">Warehouse Manager</p>
                <p className="text-sm text-muted-foreground">
                  Pune (Pilot User)
                </p>
              </div>
            </motion.div>

            {/* Testimonial 2 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl border bg-card p-6 shadow-sm"
            >
              <p className="text-muted-foreground italic">
                “Truck allocation and route clarity are much better with
                CargoMesh. Dealers get instant notifications and fewer
                back-and-forth calls.”
              </p>

              <div className="mt-4">
                <p className="font-semibold">Truck Dealer</p>
                <p className="text-sm text-muted-foreground">
                  Bangalore (Pilot User)
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      {/* ================= END TESTIMONIALS ================= */}

      {/* ================= WHY THIS MATTERS ================= */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-background to-primary/5" />

        <div className="relative z-10 container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center space-y-6"
          >
            <span className="inline-block rounded-full bg-green-500/10 px-4 py-1 text-sm font-medium text-green-600">
              Sustainability
            </span>

            <h2 className="text-3xl md:text-4xl font-bold font-display">
              Why This <span className="text-green-600">Matters</span>
            </h2>

            <p className="text-lg text-muted-foreground">
              Every inefficient shipment means wasted fuel, higher costs, and
              unnecessary carbon emissions.
            </p>

            <p className="text-lg text-muted-foreground">
              <span className="font-semibold text-foreground">
                CargoMesh optimizes truck usage
              </span>{" "}
              so fewer trucks run empty, fuel consumption is reduced, and
              logistics becomes more sustainable — without sacrificing
              efficiency.
            </p>

            <p className="text-base text-muted-foreground italic">
              “Smarter logistics today leads to a cleaner, more efficient supply
              chain tomorrow.”
            </p>
          </motion.div>
        </div>
      </section>
      {/* ================= END WHY THIS MATTERS ================= */}

      <Footer />
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-bold font-display text-primary">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
  delay,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      whileHover={{ y: -8 }}
      className="group bg-card rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all border"
    >
      <motion.div
        whileHover={{ rotate: 10, scale: 1.1 }}
        className="rounded-xl gradient-primary p-3 w-fit mb-4 group-hover:shadow-glow transition-shadow"
      >
        <Icon className="h-6 w-6 text-primary-foreground" />
      </motion.div>
      <h3 className="text-lg font-semibold font-display mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </motion.div>
  );
}

function StepCard({
  number,
  icon: Icon,
  title,
  description,
  delay,
}: {
  number: number;
  icon: React.ElementType;
  title: string;
  description: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      className="relative text-center"
    >
      <div className="relative inline-block mb-6">
        <motion.div
          whileHover={{ scale: 1.1 }}
          className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center shadow-lg"
        >
          <Icon className="h-8 w-8 text-primary-foreground" />
        </motion.div>
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent flex items-center justify-center text-sm font-bold text-accent-foreground">
          {number}
        </div>
      </div>
      <h3 className="text-lg font-semibold font-display mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </motion.div>
  );
}

function BenefitItem({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <motion.div whileHover={{ x: 8 }} className="flex items-start gap-4">
      <div className="rounded-lg bg-primary/20 p-2 shrink-0">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <h4 className="font-semibold text-primary-foreground">{title}</h4>
        <p className="text-sm text-primary-foreground/70">{description}</p>
      </div>
    </motion.div>
  );
}

function ImpactCard({
  icon: Icon,
  value,
  suffix,
  label,
  description,
  delay,
}: {
  icon: React.ElementType;
  value: string;
  suffix: string;
  label: string;
  description: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      className="text-center"
    >
      <div className="rounded-xl gradient-primary p-4 w-fit mx-auto mb-4">
        <Icon className="h-8 w-8 text-primary-foreground" />
      </div>
      <div className="text-3xl font-bold font-display mb-2">
        {value}
        <span className="text-lg text-muted-foreground">{suffix}</span>
      </div>
      <h3 className="text-lg font-semibold font-display mb-2">{label}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </motion.div>
  );
}

function TrustCard({ title, desc }) {
  return (
    <div className="min-w-[260px] rounded-xl bg-card p-4 border shadow-sm text-center">
      <p className="font-semibold">{title}</p>
      <p className="text-sm text-muted-foreground mt-1">{desc}</p>
    </div>
  );
}
