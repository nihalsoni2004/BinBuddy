# =====================================================================
# EcoLoop Nexus — backend container image
# =====================================================================
#
# WHY THIS FILE LIVES AT THE REPOSITORY ROOT
#
# It builds the backend, so backend/Dockerfile would be the tidier home.
# It sits here because hosting platforms let you configure a root
# directory, a build context and a Dockerfile path independently, and
# getting that combination wrong produces build failures that look like
# missing files rather than misconfiguration.
#
# Keeping the Dockerfile at the root means every one of those settings
# stays at its default. The COPY paths below are explicit about reaching
# into backend/, which costs one word per line and removes an entire
# class of deployment problem.
#
# ---------------------------------------------------------------------
# WHY A MULTI-STAGE BUILD
#
# Stage 1 needs the full JDK, Maven, and every downloaded dependency —
# roughly 800 MB of tooling. Stage 2 needs none of that: a compiled jar
# only needs a Java RUNTIME to execute.
#
# Only the final stage becomes the image, so everything from stage 1 is
# discarded once the jar is copied out. ~200 MB instead of ~900 MB, which
# matters on free hosting: smaller image, faster pull, faster cold start.
# =====================================================================


# ---------------------------------------------------------------------
# Stage 1 — build the jar
# ---------------------------------------------------------------------
# The Maven image is used rather than ./mvnw deliberately. The Maven
# wrapper script needs a Unix executable bit, which Git on Windows does
# not reliably preserve — the classic "builds on my machine, permission
# denied in CI" failure. This image already has Maven, so the wrapper is
# not needed at all.
FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /build

# Copy the POM alone first, then resolve dependencies.
#
# Docker caches each layer and only re-runs a step when its inputs
# change. pom.xml changes rarely; source files change constantly. This
# ordering means editing a Java file reuses the cached dependency layer
# instead of re-downloading the whole dependency tree — a 3-minute
# rebuild becomes a 30-second one.
COPY backend/pom.xml .
RUN mvn -B dependency:go-offline

# Now the sources, which change on every commit.
COPY backend/src ./src

# -DskipTests because tests already run locally before every push.
# Repeating them here would slow each deploy without adding a signal.
RUN mvn -B clean package -DskipTests


# ---------------------------------------------------------------------
# Stage 2 — the runtime image
# ---------------------------------------------------------------------
# JRE, not JDK: this stage executes the jar, it never compiles.
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Run as a non-root user.
#
# If an attacker ever achieves code execution inside this container, root
# lets them modify the filesystem and any mounted volume. A restricted
# user contains the blast radius. Two lines, and it is the most commonly
# skipped Docker security practice.
RUN addgroup -S spring && adduser -S spring -G spring

COPY --from=build /build/target/nexus-0.0.1-SNAPSHOT.jar app.jar

USER spring

# Documentation only — Render injects its own PORT at runtime and the
# application reads it (application.properties: server.port=${PORT:8080}).
EXPOSE 8080

# -XX:MaxRAMPercentage=75.0
#   The JVM's default heap sizing assumes it owns the machine. Inside a
#   512 MB container it can size a heap larger than the container limit,
#   and the platform then OOM-kills the container with no Java stack
#   trace — the process simply vanishes. Capping the heap at 75% leaves
#   headroom for metaspace, thread stacks and the JVM itself.
#
# -XX:+UseSerialGC
#   Parallel collectors spawn GC threads per CPU core. On a 0.1-CPU free
#   instance those threads compete with the application instead of
#   helping it. The serial collector is correct at this size.
ENTRYPOINT ["java", \
            "-XX:MaxRAMPercentage=75.0", \
            "-XX:+UseSerialGC", \
            "-Djava.security.egd=file:/dev/./urandom", \
            "-jar", "app.jar"]
