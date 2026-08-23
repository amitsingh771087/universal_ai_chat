import Project from "../models/Project.js";
import CustomFunction from "../models/CustomFunction.js";
import Workflow from "../models/Workflow.js";

/**
 * Loads only what the AI/rules layer needs to reason about a project:
 * collections, allowed operations, allowed fields, available functions
 * and workflows, and project-level settings (e.g. requireConfirmation).
 *
 * This is deliberately narrow - it never exposes raw DB credentials,
 * unrelated projects, or fields not declared in Project.collections.
 */
export async function loadProjectContext(projectId) {
  const project = await Project.findOne({ projectId, status: "active" }).lean();
  if (!project) return null;

  const [functions, workflows] = await Promise.all([
    CustomFunction.find({ projectId, enabled: true }).lean(),
    Workflow.find({ projectId, enabled: true }).lean(),
  ]);

  return {
    projectId: project.projectId,
    projectName: project.projectName,
    domain: project.domain,
    database: project.database,
    settings: project.settings,
    collections: project.collections.map((c) => ({
      name: c.name,
      description: c.description,
      allowedOperations: c.allowedOperations,
      fields: c.fields,
    })),
    functions: functions.map((f) => ({
      functionId: f.functionId,
      name: f.name,
      description: f.description,
      category: f.category,
      parameters: f.parameters,
      confirmationRequired: f.confirmationRequired,
    })),
    workflows: workflows.map((w) => ({
      workflowId: w.workflowId,
      name: w.name,
      description: w.description,
      triggerType: w.triggerType,
    })),
  };
}

export function findCollectionMeta(context, entityName) {
  if (!context || !entityName) return null;
  return context.collections.find((c) => c.name === entityName) || null;
}

export function isOperationAllowed(context, entityName, operation) {
  const meta = findCollectionMeta(context, entityName);
  if (!meta) return false;
  return meta.allowedOperations.includes(operation);
}

export function isFieldAllowed(context, entityName, fieldName) {
  const meta = findCollectionMeta(context, entityName);
  if (!meta) return false;
  return meta.fields.some((f) => f.name === fieldName);
}
