import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';

const ContractEditor = ({ contract, onSave, onCancel, isSaving }) => {
  const [draft, setDraft] = useState({
    summary: contract.summary || '',
    strategicDirectives: [...(contract.strategicDirectives || [])],
    checkpoints: [...(contract.checkpoints || [])],
    requirements: [...(contract.requirements || [])],
    expectedBehaviors: [...(contract.expectedBehaviors || [])],
    edgeCases: [...(contract.edgeCases || [])],
    evidenceRequirements: [...(contract.evidenceRequirements || [])],
    customFields: [...(contract.customFields || [])],
  });

  const [expandedSection, setExpandedSection] = useState({});

  const toggleExpand = (id) => {
    setExpandedSection(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleArrayChange = (category, index, field, value) => {
    const updatedArray = [...draft[category]];
    updatedArray[index] = { ...updatedArray[index], [field]: value };
    setDraft({ ...draft, [category]: updatedArray });
  };

  const handleAddArrayItem = (category, emptyItem) => {
    setDraft({ ...draft, [category]: [...draft[category], emptyItem] });
  };

  const handleRemoveArrayItem = (category, index) => {
    const updatedArray = [...draft[category]];
    updatedArray.splice(index, 1);
    setDraft({ ...draft, [category]: updatedArray });
  };

  return (
    <div className="bg-[#0D0D0E] rounded-xl overflow-hidden border border-zinc-800">
      <div className="p-6 border-b border-zinc-800 flex items-start justify-between bg-zinc-900/20">
        <div>
          <h2 className="text-lg font-medium text-zinc-100 mb-2">Edit Verification Contract</h2>
          <p className="text-sm text-zinc-500">
            Modify the structured requirements and checkpoints for this issue.
          </p>
        </div>
      </div>

      <div className="p-6 space-y-10">
        {/* Summary */}
        <section>
          <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 block">Summary</label>
          <textarea
            value={draft.summary}
            onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
            rows={3}
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600 transition-colors resize-y"
            placeholder="Describe the contract intent..."
          />
        </section>

        {/* Strategic Directives */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Strategic Directives</h3>
            <button
              onClick={() => handleAddArrayItem('strategicDirectives', { description: '', category: 'architecture', priority: 'Medium' })}
              className="text-xs flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <Plus className="w-3 h-3" /> Add Directive
            </button>
          </div>
          
          <div className="space-y-4">
            {draft.strategicDirectives.map((directive, idx) => (
              <div key={idx} className="bg-zinc-900/50 rounded-lg border border-zinc-800/50 p-4">
                <div className="flex gap-4">
                  <div className="flex-1 space-y-4">
                    <div>
                      <label className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1 block">Description</label>
                      <input
                        type="text"
                        value={directive.description}
                        onChange={(e) => handleArrayChange('strategicDirectives', idx, 'description', e.target.value)}
                        className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                        placeholder="e.g. Ensure stateless architecture..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1 block">Category</label>
                        <select
                          value={directive.category || 'architecture'}
                          onChange={(e) => handleArrayChange('strategicDirectives', idx, 'category', e.target.value)}
                          className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                        >
                          <option value="architecture">Architecture</option>
                          <option value="security">Security</option>
                          <option value="performance">Performance</option>
                          <option value="maintainability">Maintainability</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1 block">Priority</label>
                        <select
                          value={directive.priority || 'Medium'}
                          onChange={(e) => handleArrayChange('strategicDirectives', idx, 'priority', e.target.value)}
                          className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                        >
                          <option value="Critical">Critical</option>
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => handleRemoveArrayItem('strategicDirectives', idx)} className="text-zinc-600 hover:text-red-400 p-1 self-start transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Checkpoints */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Checkpoints</h3>
            <button
              onClick={() => handleAddArrayItem('checkpoints', { description: '', expectedOutcome: '', verificationMethod: '' })}
              className="text-xs flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <Plus className="w-3 h-3" /> Add Checkpoint
            </button>
          </div>
          
          <div className="space-y-4">
            {draft.checkpoints.map((chk, idx) => (
              <div key={idx} className="bg-zinc-900/50 rounded-lg border border-zinc-800/50 p-4">
                <div className="flex gap-4">
                  <div className="flex-1 space-y-4">
                    <div>
                      <label className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1 block">Description</label>
                      <input
                        type="text"
                        value={chk.description}
                        onChange={(e) => handleArrayChange('checkpoints', idx, 'description', e.target.value)}
                        className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                        placeholder="What must be true?"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1 block">Expected Outcome</label>
                        <input
                          type="text"
                          value={chk.expectedOutcome || ''}
                          onChange={(e) => handleArrayChange('checkpoints', idx, 'expectedOutcome', e.target.value)}
                          className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1 block">Verification Method</label>
                        <input
                          type="text"
                          value={chk.verificationMethod || ''}
                          onChange={(e) => handleArrayChange('checkpoints', idx, 'verificationMethod', e.target.value)}
                          className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                        />
                      </div>
                    </div>
                  </div>
                  <button onClick={() => handleRemoveArrayItem('checkpoints', idx)} className="text-zinc-600 hover:text-red-400 p-1 self-start transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {draft.checkpoints.length === 0 && (
              <div className="text-sm text-zinc-600 italic">No checkpoints defined.</div>
            )}
          </div>
        </section>

        {/* Requirements */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Requirements</h3>
            <button
              onClick={() => handleAddArrayItem('requirements', { description: '', expectedOutcome: '' })}
              className="text-xs flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <Plus className="w-3 h-3" /> Add Requirement
            </button>
          </div>
          <div className="space-y-4">
            {draft.requirements.map((req, idx) => (
              <div key={idx} className="bg-zinc-900/30 rounded-lg border border-zinc-800/30 p-4 flex gap-4">
                <div className="flex-1 space-y-3">
                  <input
                    type="text"
                    value={req.description}
                    onChange={(e) => handleArrayChange('requirements', idx, 'description', e.target.value)}
                    className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                    placeholder="Requirement description"
                  />
                  <input
                    type="text"
                    value={req.expectedOutcome || ''}
                    onChange={(e) => handleArrayChange('requirements', idx, 'expectedOutcome', e.target.value)}
                    className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                    placeholder="Expected outcome"
                  />
                </div>
                <button onClick={() => handleRemoveArrayItem('requirements', idx)} className="text-zinc-600 hover:text-red-400 p-1 self-start transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Expected Behaviors */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Expected Behaviors</h3>
            <button
              onClick={() => handleAddArrayItem('expectedBehaviors', { condition: '', expectedBehavior: '' })}
              className="text-xs flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <Plus className="w-3 h-3" /> Add Behavior
            </button>
          </div>
          <div className="space-y-4">
            {draft.expectedBehaviors.map((eb, idx) => (
              <div key={idx} className="bg-zinc-900/30 rounded-lg border border-zinc-800/30 p-4 flex gap-4">
                <div className="flex-1 space-y-3">
                  <input
                    type="text"
                    value={eb.condition}
                    onChange={(e) => handleArrayChange('expectedBehaviors', idx, 'condition', e.target.value)}
                    className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                    placeholder="Condition (When X happens...)"
                  />
                  <input
                    type="text"
                    value={eb.expectedBehavior || ''}
                    onChange={(e) => handleArrayChange('expectedBehaviors', idx, 'expectedBehavior', e.target.value)}
                    className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                    placeholder="Expected Behavior (System should do Y)"
                  />
                </div>
                <button onClick={() => handleRemoveArrayItem('expectedBehaviors', idx)} className="text-zinc-600 hover:text-red-400 p-1 self-start transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-8">
          {/* Edge Cases */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Edge Cases</h3>
              <button
                onClick={() => handleAddArrayItem('edgeCases', { description: '' })}
                className="text-xs flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            <div className="space-y-2">
              {draft.edgeCases.map((ec, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={ec.description}
                    onChange={(e) => handleArrayChange('edgeCases', idx, 'description', e.target.value)}
                    className="flex-1 bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                    placeholder="Edge case"
                  />
                  <button onClick={() => handleRemoveArrayItem('edgeCases', idx)} className="text-zinc-600 hover:text-red-400 p-2">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Evidence */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Evidence Requirements</h3>
              <button
                onClick={() => handleAddArrayItem('evidenceRequirements', { description: '', type: 'HUMAN_CONFIRMATION' })}
                className="text-xs flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            <div className="space-y-2">
              {draft.evidenceRequirements.map((ev, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={ev.description}
                    onChange={(e) => handleArrayChange('evidenceRequirements', idx, 'description', e.target.value)}
                    className="flex-1 bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                    placeholder="Evidence description"
                  />
                  <button onClick={() => handleRemoveArrayItem('evidenceRequirements', idx)} className="text-zinc-600 hover:text-red-400 p-2">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Custom Fields */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Custom Fields</h3>
            <button
              onClick={() => handleAddArrayItem('customFields', { key: '', value: '' })}
              className="text-xs flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <Plus className="w-3 h-3" /> Add Field
            </button>
          </div>
          <div className="space-y-4">
            {draft.customFields.map((cf, idx) => (
              <div key={idx} className="bg-zinc-900/30 rounded-lg border border-zinc-800/30 p-4 flex gap-4">
                <div className="flex-1 space-y-3">
                  <input
                    type="text"
                    value={cf.key}
                    onChange={(e) => handleArrayChange('customFields', idx, 'key', e.target.value)}
                    className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                    placeholder="Field Name (e.g., Target Load)"
                  />
                  <textarea
                    value={cf.value}
                    onChange={(e) => handleArrayChange('customFields', idx, 'value', e.target.value)}
                    rows={2}
                    className="w-full bg-[#0D0D0E] border border-zinc-800 rounded-md p-2 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600 resize-y"
                    placeholder="Field Value (e.g., 500 requests per second)"
                  />
                </div>
                <button onClick={() => handleRemoveArrayItem('customFields', idx)} className="text-zinc-600 hover:text-red-400 p-1 self-start transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-zinc-800 bg-zinc-900/20 flex items-center justify-end gap-3">
        <button
          onClick={onCancel}
          disabled={isSaving}
          className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-white transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={() => onSave(draft)}
          disabled={isSaving}
          className="px-6 py-2 rounded-lg text-sm font-medium bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors border border-emerald-500/20"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
};

export default ContractEditor;
