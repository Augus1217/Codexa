import { WritingBenchField } from '../WritingBench';

const ProjectMarkdownEditor = ({
    value = '',
    onChange,
    placeholder = 'Describe the issue, problem, or feature...',
    label = 'Description',
    maxLength = 10000,
    size = 'compact',
}) => {
    return (
        <WritingBenchField
            label={label}
            value={value}
            onChange={(text) => onChange?.(text)}
            placeholder={placeholder}
            maxLength={maxLength}
            size={size}
        />
    );
};

export default ProjectMarkdownEditor;
