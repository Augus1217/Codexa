/**
 * Parse Markdown text (from Shastra AI bot) into a roadmap structure.
 * Extracts headings, lists, and nested items to build stages/topics/subtopics.
 */

/**
 * Parse a markdown roadmap response into structured stages.
 * @param {string} markdown - Raw markdown text from the bot
 * @returns {{ title: string, stages: Array }}
 */
export function parseMarkdownToRoadmap(markdown) {
    if (!markdown || typeof markdown !== 'string') {
        return { title: 'Roadmap', stages: [] };
    }

    const lines = markdown.split('\n');
    let title = 'Roadmap';
    const stages = [];
    let currentStage = null;
    let currentTopic = null;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // H1 = Overall roadmap title
        if (line.startsWith('# ') && !line.startsWith('## ')) {
            title = line.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
            continue;
        }

        // H2 = Stage/Phase (e.g., "## Phase 1: Foundation")
        if (line.startsWith('## ')) {
            // Save previous stage
            if (currentStage) {
                if (currentTopic) {
                    currentStage.topics.push(currentTopic);
                    currentTopic = null;
                }
                stages.push(currentStage);
            }

            const stageTitle = line.replace(/^##\s*/, '').replace(/\*\*/g, '').trim();
            currentStage = {
                title: stageTitle,
                description: '',
                topics: [],
                status: 'not-started',
            };
            continue;
        }

        // H3 = Topic (e.g., "### JavaScript Fundamentals")
        if (line.startsWith('### ')) {
            if (currentTopic && currentStage) {
                currentStage.topics.push(currentTopic);
            }

            const topicTitle = line.replace(/^###\s*/, '').replace(/\*\*/g, '').trim();
            currentTopic = {
                title: topicTitle,
                description: '',
                subtopics: [],
                status: 'not-started',
                isOptional: topicTitle.toLowerCase().includes('optional') || topicTitle.toLowerCase().includes('alternative'),
                isAlternative: topicTitle.toLowerCase().includes('alternative') || topicTitle.toLowerCase().includes('or choose'),
            };
            continue;
        }

        // H4 = Subtopic heading
        if (line.startsWith('#### ')) {
            const subTitle = line.replace(/^####\s*/, '').replace(/\*\*/g, '').trim();
            if (currentTopic) {
                currentTopic.subtopics.push({ title: subTitle, status: 'not-started' });
            }
            continue;
        }

        // List items (- or * or numbered)
        const listMatch = line.match(/^[-*]\s+(.+)/) || line.match(/^\d+[.)]\s+(.+)/);
        if (listMatch) {
            const itemText = listMatch[1].replace(/\*\*/g, '').trim();

            // If we're inside a topic, these are subtopics
            if (currentTopic) {
                // Detect recommendation/alternative signals
                const isRecommended = itemText.toLowerCase().includes('recommend') ||
                    itemText.toLowerCase().includes('✅') ||
                    itemText.toLowerCase().includes('⭐');
                const isAlternative = itemText.toLowerCase().includes('alternative') ||
                    itemText.toLowerCase().includes('option');

                currentTopic.subtopics.push({
                    title: itemText,
                    status: 'not-started',
                    isRecommended,
                    isAlternative,
                });
            } else if (currentStage) {
                // Top-level list items under a stage become topics
                currentTopic = {
                    title: itemText,
                    description: '',
                    subtopics: [],
                    status: 'not-started',
                    isOptional: false,
                    isAlternative: false,
                };
                currentStage.topics.push(currentTopic);
                currentTopic = null;
            }
            continue;
        }

        // Plain text = description for current context
        if (currentTopic) {
            currentTopic.description = currentTopic.description
                ? currentTopic.description + ' ' + line
                : line;
        } else if (currentStage) {
            currentStage.description = currentStage.description
                ? currentStage.description + ' ' + line
                : line;
        }
    }

    // Push remaining stage/topic
    if (currentTopic && currentStage) {
        currentStage.topics.push(currentTopic);
    }
    if (currentStage) {
        stages.push(currentStage);
    }

    // If no stages found (flat list), create a single stage
    if (stages.length === 0 && lines.length > 0) {
        const fallbackStage = {
            title: title,
            description: '',
            topics: [],
            status: 'not-started',
        };

        lines.forEach(line => {
            const trimmed = line.trim();
            const match = trimmed.match(/^[-*]\s+(.+)/) || trimmed.match(/^\d+[.)]\s+(.+)/);
            if (match) {
                fallbackStage.topics.push({
                    title: match[1].replace(/\*\*/g, '').trim(),
                    description: '',
                    subtopics: [],
                    status: 'not-started',
                    isOptional: false,
                    isAlternative: false,
                });
            }
        });

        if (fallbackStage.topics.length > 0) {
            stages.push(fallbackStage);
        }
    }

    return { title, stages };
}
