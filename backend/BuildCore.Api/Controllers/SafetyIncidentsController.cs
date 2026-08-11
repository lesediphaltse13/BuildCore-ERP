using BuildCore.Api.Data;
using BuildCore.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BuildCore.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SafetyIncidentsController : ControllerBase
{
    private readonly AppDbContext _context;
    public SafetyIncidentsController(AppDbContext context) { _context = context; }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SafetyIncident>>> GetAll() => await _context.SafetyIncidents.ToListAsync();

    [HttpGet("{id}")] public async Task<ActionResult<SafetyIncident>> GetById(int id)
    {
        var item = await _context.SafetyIncidents.FindAsync(id);
        return item == null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<SafetyIncident>> Create(SafetyIncident item)
    {
        _context.SafetyIncidents.Add(item);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
    }

    [HttpPut("{id}")] public async Task<IActionResult> Update(int id, SafetyIncident item)
    {
        if (id != item.Id) return BadRequest();
        _context.Entry(item).State = EntityState.Modified;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")] public async Task<IActionResult> Delete(int id)
    {
        var item = await _context.SafetyIncidents.FindAsync(id);
        if (item == null) return NotFound();
        _context.SafetyIncidents.Remove(item);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
