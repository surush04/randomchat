import 'package:flutter/material.dart';
import 'package:randomchat/l10n/app_localizations.dart';
import 'package:randomchat/services/auth_service.dart';
import 'package:randomchat/services/config.dart';

class FilterSection extends StatefulWidget {
  final AuthData auth;
  final L10n l10n;
  final void Function(AuthData auth) onUpdate;
  final bool disabled;

  const FilterSection({
    super.key,
    required this.auth,
    required this.l10n,
    required this.onUpdate,
    this.disabled = false,
  });

  @override
  State<FilterSection> createState() => _FilterSectionState();
}

class _FilterSectionState extends State<FilterSection> {
  bool _open = false;
  late String _gender;
  late String _searchGender;
  late TextEditingController _ageController;
  late TextEditingController _ageMinController;
  late TextEditingController _ageMaxController;
  bool _loading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _gender = widget.auth.gender ?? 'male';
    _searchGender = widget.auth.searchGender ?? 'any';
    _ageController = TextEditingController(text: '${widget.auth.age ?? 18}');
    _ageMinController = TextEditingController(text: '${widget.auth.searchAgeMin ?? 18}');
    _ageMaxController = TextEditingController(text: '${widget.auth.searchAgeMax ?? 35}');
  }

  String _genderLabel(String value) {
    if (value == 'male') return widget.l10n.male;
    if (value == 'female') return widget.l10n.female;
    return widget.l10n.any;
  }

  Future<void> _save() async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final auth = await AuthService.updateProfile(
        token: widget.auth.token,
        gender: _gender,
        searchGender: _searchGender,
        age: int.parse(_ageController.text),
        searchAgeMin: int.parse(_ageMinController.text),
        searchAgeMax: int.parse(_ageMaxController.text),
      );
      widget.onUpdate(auth);
      setState(() => _open = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(widget.l10n.filtersSaved)),
        );
      }
    } on AuthException catch (_) {
      setState(() => _error = widget.l10n.profileError);
    } catch (_) {
      setState(() => _error = widget.l10n.connectionError);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = widget.l10n;

    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 20),
      decoration: BoxDecoration(
        color: const Color(0xFF1E293B),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFF334155)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          InkWell(
            onTap: widget.disabled ? null : () => setState(() => _open = !_open),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    l10n.filtersTitle,
                    style: const TextStyle(
                      color: Color(0xFFA5B4FC),
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  Text(_open ? '▲' : '▼', style: const TextStyle(color: Colors.grey)),
                ],
              ),
            ),
          ),
          if (!_open)
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('${l10n.myGender}: ${_genderLabel(_gender)}',
                      style: TextStyle(color: Colors.grey[400], fontSize: 13)),
                  Text('${l10n.searchGenderLabel}: ${_genderLabel(_searchGender)}',
                      style: TextStyle(color: Colors.grey[400], fontSize: 13)),
                  Text('${l10n.myAge}: ${_ageController.text}',
                      style: TextStyle(color: Colors.grey[400], fontSize: 13)),
                  Text('${l10n.ageFrom}–${l10n.ageTo}: ${_ageMinController.text}–${_ageMaxController.text}',
                      style: TextStyle(color: Colors.grey[400], fontSize: 13)),
                ],
              ),
            ),
          if (_open) ...[
            const Divider(height: 1),
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                children: [
                  DropdownButtonFormField<String>(
                    value: _gender,
                    decoration: InputDecoration(
                      labelText: l10n.myGender,
                      border: const OutlineInputBorder(),
                    ),
                    items: [
                      DropdownMenuItem(value: 'male', child: Text(l10n.male)),
                      DropdownMenuItem(value: 'female', child: Text(l10n.female)),
                    ],
                    onChanged: (v) => setState(() => _gender = v!),
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    value: _searchGender,
                    decoration: InputDecoration(
                      labelText: l10n.searchGenderLabel,
                      border: const OutlineInputBorder(),
                    ),
                    items: [
                      DropdownMenuItem(value: 'male', child: Text(l10n.male)),
                      DropdownMenuItem(value: 'female', child: Text(l10n.female)),
                      DropdownMenuItem(value: 'any', child: Text(l10n.any)),
                    ],
                    onChanged: (v) => setState(() => _searchGender = v!),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _ageController,
                    decoration: InputDecoration(
                      labelText: l10n.myAge,
                      border: const OutlineInputBorder(),
                    ),
                    keyboardType: TextInputType.number,
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _ageMinController,
                          decoration: InputDecoration(
                            labelText: l10n.ageFrom,
                            border: const OutlineInputBorder(),
                          ),
                          keyboardType: TextInputType.number,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: TextField(
                          controller: _ageMaxController,
                          decoration: InputDecoration(
                            labelText: l10n.ageTo,
                            border: const OutlineInputBorder(),
                          ),
                          keyboardType: TextInputType.number,
                        ),
                      ),
                    ],
                  ),
                  if (_error != null) ...[
                    const SizedBox(height: 8),
                    Text(_error!, style: const TextStyle(color: Colors.redAccent)),
                  ],
                  const SizedBox(height: 12),
                  FilledButton(
                    onPressed: _loading ? null : _save,
                    child: Text(_loading ? '...' : l10n.saveFilters),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  @override
  void dispose() {
    _ageController.dispose();
    _ageMinController.dispose();
    _ageMaxController.dispose();
    super.dispose();
  }
}
